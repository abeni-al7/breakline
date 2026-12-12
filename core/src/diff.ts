// Compares two OpenAPI documents operation by operation: parameters and request bodies on the
// sending side, responses on the reading side, and the operations themselves.

import { compareSchemas, type Level, type Side } from './schema.ts'
import { deref, isObj, type Json, type Obj, type Path, type Spec } from './spec.ts'

export const METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'] as const

export interface Change {
  id: string
  level: Level
  /** "POST /orders", or "whole API" for document-level changes. */
  op: string
  side: Side | 'operation'
  /** Where within the operation: "request body", "query parameter limit", "response 200". */
  where: string
  field: string
  title: string
  detail: string
  oldLine?: number
  newLine?: number
}

/** `/orders/{id}` and `/orders/{orderId}` are the same route. */
const routeKey = (p: string) => p.replace(/\{[^}]+\}/g, '{}')

interface Op {
  path: string
  method: string
  op: Obj
  at: Path
  /** Path-level parameters merged with the operation's own. */
  params: { p: Obj; at: Path }[]
}

function operations(spec: Spec): Map<string, Op> {
  const out = new Map<string, Op>()
  const paths = isObj(spec.root.paths) ? spec.root.paths : {}
  for (const [path, itemRaw] of Object.entries(paths)) {
    const item = deref(spec.root, itemRaw, ['paths', path])
    if (!isObj(item.value)) continue
    const shared = Array.isArray(item.value.parameters) ? item.value.parameters : []
    for (const m of METHODS) {
      const op = item.value[m]
      if (!isObj(op)) continue
      const own = Array.isArray(op.parameters) ? op.parameters : []
      const params = new Map<string, { p: Obj; at: Path }>()
      const collect = (list: Json[], base: Path) =>
        list.forEach((raw, i) => {
          const r = deref(spec.root, raw, [...base, 'parameters', i])
          if (isObj(r.value) && typeof r.value.name === 'string' && typeof r.value.in === 'string') params.set(`${r.value.in}:${r.value.name}`, { p: r.value, at: r.path })
        })
      collect(shared, [...item.path])
      collect(own, [...item.path, m])
      const key = `${m} ${routeKey(path)}`
      if (!out.has(key)) out.set(key, { path, method: m, op, at: [...item.path, m], params: [...params.values()] })
    }
  }
  return out
}

const opName = (o: Op) => `${o.method.toUpperCase()} ${o.path}`

function securityOf(root: Obj, op: Obj): string[] {
  const s = Array.isArray(op.security) ? op.security : Array.isArray(root.security) ? root.security : []
  if (!s.length || s.some((r) => isObj(r) && !Object.keys(r).length)) return []
  return [...new Set(s.flatMap((r) => (isObj(r) ? Object.keys(r) : [])))].sort()
}

/** The media types of a request body or response, with their schema paths. */
function content(root: Obj, v: Json | undefined, at: Path): { obj: Obj | undefined; at: Path; media: Map<string, { schema: Json | undefined; at: Path }> } {
  const r = deref(root, v, at)
  const media = new Map<string, { schema: Json | undefined; at: Path }>()
  if (isObj(r.value) && isObj(r.value.content))
    for (const [type, m] of Object.entries(r.value.content)) if (isObj(m)) media.set(type, { schema: m.schema, at: [...r.path, 'content', type, 'schema'] })
  return { obj: isObj(r.value) ? r.value : undefined, at: r.path, media }
}

export function diffSpecs(a: Spec, b: Spec): Change[] {
  const out: Change[] = []
  const push = (c: Omit<Change, 'id'>) => out.push({ ...c, id: `${c.op}|${c.where}|${c.field}|${c.title}` })
  const oldOps = operations(a)
  const newOps = operations(b)

  for (const [key, o] of oldOps) {
    const n = newOps.get(key)
    const name = opName(o)
    if (!n) {
      push({ level: 'breaking', op: name, side: 'operation', where: 'operation', field: '', title: `${name} was removed`, detail: 'Old clients that call it get 404 or 405.', oldLine: a.line(o.at) })
      continue
    }
    const nname = opName(n)
    if (o.path !== n.path) push({ level: 'safe', op: nname, side: 'operation', where: 'path', field: '', title: `Path parameter renamed: ${o.path} → ${n.path}`, detail: 'The URL is the same; only the name in the document changed.', oldLine: a.line(o.at), newLine: b.line(n.at) })
    if (n.op.deprecated === true && o.op.deprecated !== true) push({ level: 'safe', op: nname, side: 'operation', where: 'operation', field: '', title: `${nname} is now deprecated`, detail: 'It still works; clients should move off it.', newLine: b.line([...n.at, 'deprecated']) })

    const os = securityOf(a.root, o.op)
    const ns = securityOf(b.root, n.op)
    if (ns.length && (!os.length || !ns.some((x) => os.includes(x))))
      push({ level: 'breaking', op: nname, side: 'operation', where: 'security', field: '', title: os.length ? `Needs ${ns.join(' or ')} instead of ${os.join(' or ')}` : `Now needs ${ns.join(' or ')}`, detail: 'Old clients do not send these credentials and get 401.', oldLine: a.line(o.at), newLine: b.line([...n.at, 'security']) })

    // Parameters.
    const nParams = new Map(n.params.map((x) => [`${x.p.in}:${x.p.name}`, x]))
    const oByName = new Map(o.params.map((x) => [String(x.p.name), x]))
    for (const x of n.params) {
      const k = `${x.p.in}:${x.p.name}`
      const old = o.params.find((y) => `${y.p.in}:${y.p.name}` === k)
      const label = `${x.p.in} parameter ${x.p.name}`
      if (!old) {
        const moved = oByName.get(String(x.p.name))
        if (moved && x.p.in !== 'path') push({ level: 'breaking', op: nname, side: 'request', where: label, field: String(x.p.name), title: `\`${x.p.name}\` moved from ${moved.p.in} to ${x.p.in}`, detail: 'Old clients still send it in the old place.', oldLine: a.line(moved.at), newLine: b.line(x.at) })
        else if (x.p.in === 'path') continue
        else if (x.p.required === true) push({ level: 'breaking', op: nname, side: 'request', where: label, field: String(x.p.name), title: `New required ${label}`, detail: 'Old clients do not send it and are rejected.', newLine: b.line(x.at) })
        else push({ level: 'safe', op: nname, side: 'request', where: label, field: String(x.p.name), title: `New optional ${label}`, detail: 'Old clients can leave it out.', newLine: b.line(x.at) })
        continue
      }
      if (old.p.required !== true && x.p.required === true) push({ level: 'breaking', op: nname, side: 'request', where: label, field: String(x.p.name), title: `\`${x.p.name}\` is now required`, detail: 'Old clients that leave it out are rejected.', oldLine: a.line(old.at), newLine: b.line(x.at) })
      for (const s of compareSchemas('request', a.root, b.root, old.p.schema, x.p.schema, [...old.at, 'schema'], [...x.at, 'schema'], String(x.p.name)))
        push({ level: s.level, op: nname, side: 'request', where: label, field: s.field, title: s.title, detail: s.detail, oldLine: a.line(s.oldPath), newLine: b.line(s.newPath) })
    }
    for (const x of o.params) {
      const k = `${x.p.in}:${x.p.name}`
      if (x.p.in === 'path' || nParams.has(k) || n.params.some((y) => y.p.name === x.p.name)) continue
      push({ level: 'risky', op: nname, side: 'request', where: `${x.p.in} parameter ${x.p.name}`, field: String(x.p.name), title: `${x.p.in} parameter \`${x.p.name}\` was removed`, detail: 'Old clients still send it; the API ignores it now, so the filter or option it set no longer applies.', oldLine: a.line(x.at) })
    }

    // Request body.
    const ob = content(a.root, o.op.requestBody, [...o.at, 'requestBody'])
    const nb = content(b.root, n.op.requestBody, [...n.at, 'requestBody'])
    if (!ob.obj && nb.obj?.required === true) push({ level: 'breaking', op: nname, side: 'request', where: 'request body', field: '', title: 'A request body is now required', detail: 'Old clients send none.', newLine: b.line(nb.at) })
    if (ob.obj && nb.obj && ob.obj.required !== true && nb.obj.required === true) push({ level: 'breaking', op: nname, side: 'request', where: 'request body', field: '', title: 'The request body is now required', detail: 'Old clients that send none are rejected.', oldLine: a.line(ob.at), newLine: b.line(nb.at) })
    if (ob.obj && !nb.obj) push({ level: 'risky', op: nname, side: 'request', where: 'request body', field: '', title: 'The request body was removed', detail: 'Old clients still send one; the API ignores it now.', oldLine: a.line(ob.at) })
    for (const [type, m] of ob.media) {
      const nm = nb.media.get(type)
      if (!nm) {
        if (nb.obj) push({ level: 'breaking', op: nname, side: 'request', where: 'request body', field: '', title: `The request body no longer accepts ${type}`, detail: 'Old clients send this content type and get 415.', oldLine: a.line(m.at) })
        continue
      }
      for (const s of compareSchemas('request', a.root, b.root, m.schema, nm.schema, m.at, nm.at))
        push({ level: s.level, op: nname, side: 'request', where: `request body (${type})`, field: s.field, title: s.title, detail: s.detail, oldLine: a.line(s.oldPath), newLine: b.line(s.newPath) })
    }

    // Responses.
    const oRes = isObj(o.op.responses) ? o.op.responses : {}
    const nRes = isObj(n.op.responses) ? n.op.responses : {}
    for (const [code, raw] of Object.entries(oRes)) {
      const nraw = nRes[code]
      const where = `response ${code}`
      if (nraw === undefined) {
        const success = /^2/.test(code)
        push({ level: success ? 'breaking' : 'risky', op: nname, side: 'response', where, field: '', title: `Response ${code} was removed`, detail: success ? 'Old clients check for this status and treat anything else as a failure.' : 'Old clients that handle this error specially will see a different one.', oldLine: a.line([...o.at, 'responses', code]) })
        continue
      }
      const oc = content(a.root, raw, [...o.at, 'responses', code])
      const nc = content(b.root, nraw, [...n.at, 'responses', code])
      for (const [type, m] of oc.media) {
        const nm = nc.media.get(type)
        if (!nm) {
          push({ level: 'breaking', op: nname, side: 'response', where, field: '', title: `Response ${code} is no longer ${type}`, detail: 'Old clients parse this content type.', oldLine: a.line(m.at) })
          continue
        }
        for (const s of compareSchemas('response', a.root, b.root, m.schema, nm.schema, m.at, nm.at))
          push({ level: s.level, op: nname, side: 'response', where: `${where} (${type})`, field: s.field, title: s.title, detail: s.detail, oldLine: a.line(s.oldPath), newLine: b.line(s.newPath) })
      }
    }
    for (const code of Object.keys(nRes))
      if (!(code in oRes)) {
        const success = /^2/.test(code)
        push({ level: success ? 'risky' : 'safe', op: nname, side: 'response', where: `response ${code}`, field: '', title: `New response ${code}`, detail: success ? 'Old clients that check for one exact success status may treat this one as a failure.' : 'Old clients handle it as a generic error.', newLine: b.line([...n.at, 'responses', code]) })
      }
  }
  for (const [key, n] of newOps) if (!oldOps.has(key)) push({ level: 'safe', op: opName(n), side: 'operation', where: 'operation', field: '', title: `${opName(n)} was added`, detail: 'New; old clients do not call it.', newLine: b.line(n.at) })

  // The same change reported twice (a shared $ref reached from two places in one operation) is kept once.
  const seen = new Set<string>()
  const order: Level[] = ['breaking', 'risky', 'safe']
  return out.filter((c) => !seen.has(c.id) && seen.add(c.id)).sort((x, y) => order.indexOf(x.level) - order.indexOf(y.level))
}
