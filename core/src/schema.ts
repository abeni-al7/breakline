// Compares two JSON Schemas for one side of the wire. What clients send (request) may only get
// looser; what clients read (response) may only get tighter. The same edit can be safe on one side
// and break clients on the other.

import { deref, isObj, type Json, type Obj, type Path } from './spec.ts'

export type Side = 'request' | 'response'
export type Level = 'breaking' | 'risky' | 'safe'

export interface SchemaChange {
  level: Level
  /** Where in the payload: "customer_id", "items[].sku". */
  field: string
  title: string
  detail: string
  oldPath: Path
  newPath: Path
}

interface Ctx {
  side: Side
  oldRoot: Obj
  newRoot: Obj
  out: SchemaChange[]
  /** $ref pairs being compared further up this path: meeting one again means the schema is recursive. */
  stack: Set<string>
}

const TYPES = ['string', 'number', 'integer', 'boolean', 'array', 'object', 'null']

/** The JSON types a schema allows, with `nullable` (3.0) folded in; null when it allows anything. */
export function typesOf(s: Obj): Set<string> | null {
  let t: string[] | null = null
  if (typeof s.type === 'string') t = [s.type]
  else if (Array.isArray(s.type)) t = s.type.filter((x): x is string => typeof x === 'string')
  if (!t) {
    if (isObj(s.properties)) t = ['object']
    else if (s.items) t = ['array']
    else return null
  }
  const set = new Set(t.filter((x) => TYPES.includes(x)))
  if (s.nullable === true) set.add('null')
  if (Array.isArray(s.enum) && s.enum.includes(null)) set.add('null')
  return set
}

/** `allOf` folded into one schema: properties and required lists merged. */
function flatten(root: Obj, s: Obj, path: Path, depth = 0): Obj {
  if (!Array.isArray(s.allOf) || depth > 8) return s
  const out: Obj = { ...s }
  delete out.allOf
  const props: Obj = isObj(s.properties) ? { ...s.properties } : {}
  const required = new Set<string>(Array.isArray(s.required) ? (s.required as string[]) : [])
  s.allOf.forEach((part, i) => {
    const r = deref(root, part, [...path, 'allOf', i])
    if (!isObj(r.value)) return
    const f = flatten(root, r.value, r.path, depth + 1)
    if (isObj(f.properties)) Object.assign(props, f.properties)
    if (Array.isArray(f.required)) for (const x of f.required) if (typeof x === 'string') required.add(x)
    for (const [k, v] of Object.entries(f)) if (!['properties', 'required'].includes(k) && !(k in out)) out[k] = v
  })
  if (Object.keys(props).length) out.properties = props
  if (required.size) out.required = [...required]
  if (!out.type && Object.keys(props).length) out.type = 'object'
  return out
}

const shown = (v: Json) => JSON.stringify(v)
const join = (field: string, k: string) => (field ? `${field}.${k}` : k)
const list = (xs: Json[]) => xs.map(shown).join(', ')
const subset = (a: Set<string>, b: Set<string>) => [...a].every((x) => b.has(x) || (x === 'integer' && b.has('number')))

function add(c: Ctx, level: Level, field: string, title: string, detail: string, oldPath: Path, newPath: Path) {
  c.out.push({ level, field, title, detail, oldPath, newPath })
}

/** Numeric and length limits: [keyword, which direction tightens]. */
const LIMITS: [string, 'down' | 'up'][] = [
  ['maxLength', 'down'],
  ['minLength', 'up'],
  ['maximum', 'down'],
  ['minimum', 'up'],
  ['exclusiveMaximum', 'down'],
  ['exclusiveMinimum', 'up'],
  ['maxItems', 'down'],
  ['minItems', 'up'],
  ['maxProperties', 'down'],
  ['minProperties', 'up'],
]

function compare(c: Ctx, oldIn: Json | undefined, newIn: Json | undefined, oldAt: Path, newAt: Path, field: string, depth: number) {
  if (depth > 40) return
  const o = deref(c.oldRoot, oldIn, oldAt)
  const n = deref(c.newRoot, newIn, newAt)
  if (!isObj(o.value) || !isObj(n.value)) return
  const key = isObj(oldIn) && isObj(newIn) && typeof oldIn.$ref === 'string' && typeof newIn.$ref === 'string' ? `${oldIn.$ref}|${newIn.$ref}` : ''
  if (key) {
    if (c.stack.has(key)) return
    c.stack.add(key)
  }
  try {
    compareResolved(c, o, n, field, depth)
  } finally {
    if (key) c.stack.delete(key)
  }
}

function compareResolved(c: Ctx, o: { value: Json | undefined; path: Path }, n: { value: Json | undefined; path: Path }, field: string, depth: number) {
  if (!isObj(o.value) || !isObj(n.value)) return
  const os = flatten(c.oldRoot, o.value, o.path)
  const ns = flatten(c.newRoot, n.value, n.path)
  const op = o.path
  const np = n.path
  const req = c.side === 'request'
  const name = field || 'the body'

  // Types.
  const ot = typesOf(os)
  const nt = typesOf(ns)
  if (ot && nt) {
    const oNull = ot.has('null')
    const nNull = nt.has('null')
    const oBase = new Set([...ot].filter((x) => x !== 'null'))
    const nBase = new Set([...nt].filter((x) => x !== 'null'))
    if (req) {
      if (!subset(oBase, nBase)) add(c, 'breaking', field, `\`${name}\` changed type from ${[...oBase].join(' or ')} to ${[...nBase].join(' or ')}`, 'Old clients still send the old type, and the API now rejects it.', [...op, 'type'], [...np, 'type'])
      if (oNull && !nNull) add(c, 'breaking', field, `\`${name}\` no longer accepts null`, 'Old clients that send null are now rejected.', op, np)
    } else {
      if (!subset(nBase, oBase)) add(c, 'breaking', field, `\`${name}\` changed type from ${[...oBase].join(' or ')} to ${[...nBase].join(' or ')}`, 'Old clients parse it as the old type and fail or misread it.', [...op, 'type'], [...np, 'type'])
      if (nNull && !oNull) add(c, 'breaking', field, `\`${name}\` can now be null`, 'Old clients read it as always present and crash or show "null" when it is not.', op, np)
    }
  } else if (ot && !nt && !req) add(c, 'risky', field, `\`${name}\` no longer says what type it is`, 'Old clients may get values of a type they do not expect.', op, np)

  // Enums.
  if (Array.isArray(os.enum) || Array.isArray(ns.enum)) {
    const oe = Array.isArray(os.enum) ? os.enum : null
    const ne = Array.isArray(ns.enum) ? ns.enum : null
    const key = (v: Json) => shown(v)
    if (oe && ne) {
      const removed = oe.filter((v) => !ne.some((w) => key(w) === key(v)))
      const added = ne.filter((v) => !oe.some((w) => key(w) === key(v)))
      if (req && removed.length) add(c, 'breaking', field, `\`${name}\` no longer accepts ${list(removed)}`, 'Old clients that send these values are now rejected.', [...op, 'enum'], [...np, 'enum'])
      if (!req && added.length) add(c, 'risky', field, `\`${name}\` can now be ${list(added)}`, 'Clients that switch over every known value (typed enums in Swift, Kotlin, TypeScript) fail or fall through on the new one.', [...op, 'enum'], [...np, 'enum'])
      if (req && added.length) add(c, 'safe', field, `\`${name}\` also accepts ${list(added)}`, 'Old clients never send it; new clients can.', [...op, 'enum'], [...np, 'enum'])
    } else if (!oe && ne && req) add(c, 'breaking', field, `\`${name}\` now only accepts ${list(ne)}`, 'Old clients may send other values, which are now rejected.', op, [...np, 'enum'])
    else if (oe && !ne && !req) add(c, 'risky', field, `\`${name}\` is no longer limited to ${list(oe)}`, 'Old clients that switch over the listed values may get one they do not handle.', [...op, 'enum'], np)
  }

  // Limits and patterns.
  for (const [kw, tightens] of LIMITS) {
    const a = typeof os[kw] === 'number' ? (os[kw] as number) : undefined
    const b = typeof ns[kw] === 'number' ? (ns[kw] as number) : undefined
    if (a === b || b === undefined && a === undefined) continue
    const tighter = b !== undefined && (a === undefined || (tightens === 'down' ? b < a : b > a))
    const looser = a !== undefined && (b === undefined || (tightens === 'down' ? b > a : b < a))
    if (req && tighter) add(c, 'breaking', field, `\`${name}\` ${kw} ${a === undefined ? `is now ${b}` : `went from ${a} to ${b}`}`, 'Values old clients send can now fall outside the limit and be rejected.', [...op, kw], [...np, kw])
    if (!req && looser) add(c, 'risky', field, `\`${name}\` ${kw} ${b === undefined ? `${a} was removed` : `went from ${a} to ${b}`}`, 'Old clients that relied on the limit (column sizes, buffers, validation) may get values outside it.', [...op, kw], [...np, kw])
  }
  if (typeof ns.pattern === 'string' && ns.pattern !== os.pattern && req) add(c, 'breaking', field, `\`${name}\` ${os.pattern ? 'has a different pattern' : 'now has a pattern'}`, `Values must match \`${ns.pattern}\`; old clients may send values that do not.`, [...op, 'pattern'], [...np, 'pattern'])
  if (typeof os.format === 'string' && typeof ns.format === 'string' && os.format !== ns.format) add(c, req ? 'breaking' : 'risky', field, `\`${name}\` format changed from ${os.format} to ${ns.format}`, req ? 'Old clients send the old format.' : 'Old clients parse the old format.', [...op, 'format'], [...np, 'format'])
  if (req && os.default !== undefined && ns.default !== undefined && shown(os.default) !== shown(ns.default)) add(c, 'risky', field, `\`${name}\` default changed from ${shown(os.default)} to ${shown(ns.default)}`, 'Old clients that leave it out now get different behaviour.', [...op, 'default'], [...np, 'default'])

  // Object properties.
  const oProps = isObj(os.properties) ? os.properties : {}
  const nProps = isObj(ns.properties) ? ns.properties : {}
  const oReq = new Set(Array.isArray(os.required) ? (os.required as string[]) : [])
  const nReq = new Set(Array.isArray(ns.required) ? (ns.required as string[]) : [])
  const closed = ns.additionalProperties === false
  for (const k of new Set([...Object.keys(oProps), ...Object.keys(nProps)])) {
    const f = join(field, k)
    const inOld = k in oProps
    const inNew = k in nProps
    const pOld = [...op, 'properties', k]
    const pNew = [...np, 'properties', k]
    if (inOld && !inNew) {
      if (req) add(c, closed ? 'breaking' : 'risky', f, `\`${f}\` was removed`, closed ? 'Old clients still send it, and the schema now rejects unknown fields.' : 'Old clients still send it; the API now ignores it, so whatever it did no longer happens.', pOld, np)
      else add(c, 'breaking', f, `\`${f}\` was removed`, 'Old clients read it and get nothing.', pOld, np)
      continue
    }
    if (!inOld && inNew) {
      if (req && nReq.has(k)) add(c, 'breaking', f, `\`${f}\` is a new required field`, 'Old clients do not send it, so every request they make is now rejected.', op, pNew)
      else add(c, 'safe', f, `\`${f}\` was added`, req ? 'Optional, so old clients can leave it out.' : 'Old clients ignore fields they do not know.', op, pNew)
      continue
    }
    if (req && !oReq.has(k) && nReq.has(k)) add(c, 'breaking', f, `\`${f}\` is now required`, 'Old clients that leave it out are now rejected.', [...op, 'required'], [...np, 'required'])
    if (!req && oReq.has(k) && !nReq.has(k)) add(c, 'breaking', f, `\`${f}\` is no longer always returned`, 'Old clients read it as always present.', [...op, 'required'], [...np, 'required'])
    compare(c, oProps[k], nProps[k], pOld, pNew, f, depth + 1)
  }
  if (req && os.additionalProperties !== false && ns.additionalProperties === false && Object.keys(oProps).length) add(c, 'risky', field, `\`${name}\` no longer accepts unknown fields`, 'Old clients that send extra fields are now rejected.', op, [...np, 'additionalProperties'])

  // Arrays.
  if (os.items || ns.items) compare(c, os.items, ns.items, [...op, 'items'], [...np, 'items'], `${field}[]`, depth + 1)

  // Unions: compared by count only.
  for (const kw of ['oneOf', 'anyOf'] as const) {
    const a = Array.isArray(os[kw]) ? (os[kw] as Json[]).length : 0
    const b = Array.isArray(ns[kw]) ? (ns[kw] as Json[]).length : 0
    if (!a || !b || a === b) continue
    const label = `\`${name}\` ${kw} went from ${a} to ${b} options`
    if (req && b < a) add(c, 'breaking', field, label, 'Old clients may send a shape that is no longer accepted.', [...op, kw], [...np, kw])
    if (!req && b > a) add(c, 'risky', field, label, 'Old clients may get a shape they do not know.', [...op, kw], [...np, kw])
  }
}

export function compareSchemas(side: Side, oldRoot: Obj, newRoot: Obj, oldSchema: Json | undefined, newSchema: Json | undefined, oldAt: Path, newAt: Path, field = ''): SchemaChange[] {
  const c: Ctx = { side, oldRoot, newRoot, out: [], stack: new Set() }
  compare(c, oldSchema, newSchema, oldAt, newAt, field, 0)
  return c.out
}
