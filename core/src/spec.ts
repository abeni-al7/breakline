// Reads an OpenAPI document (YAML or JSON) and keeps a way back from any JSON path to its line.

import { isMap, isSeq, LineCounter, parseDocument, type Document } from 'yaml'

export const INPUT_LIMIT = 1_000_000

export type Json = null | boolean | number | string | Json[] | { [k: string]: Json }
export type Obj = { [k: string]: Json }
export type Path = (string | number)[]

export interface Spec {
  root: Obj
  version: string
  title: string
  problems: { line: number; message: string }[]
  /** The 1-based line of a JSON path, or of its nearest ancestor that exists. */
  line: (path: Path) => number
}

export const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v)

export function readSpec(text: string): Spec {
  const lines = new LineCounter()
  const empty: Spec = { root: {}, version: '', title: '', problems: [], line: () => 1 }
  if (!text.trim()) return empty
  if (text.length > INPUT_LIMIT) return { ...empty, problems: [{ line: 1, message: `The document is over ${INPUT_LIMIT / 1_000_000} MB.` }] }
  const doc: Document = parseDocument(text, { lineCounter: lines, uniqueKeys: false })
  const problems = doc.errors.map((e) => ({ line: e.linePos?.[0]?.line ?? 1, message: e.message.split('\n')[0]! }))
  let root: unknown
  try {
    root = doc.toJS({ maxAliasCount: 200 })
  } catch (e) {
    problems.push({ line: 1, message: (e as Error).message })
  }
  if (!isObj(root)) return { ...empty, problems: problems.length ? problems : [{ line: 1, message: 'This is not an OpenAPI document: the top level is not a map.' }] }
  const version = typeof root.openapi === 'string' ? root.openapi : ''
  if (!version) problems.push({ line: 1, message: root.swagger ? 'Swagger 2.0 is not supported; convert it to OpenAPI 3 first.' : 'There is no `openapi:` version field.' })
  else if (!/^3\.[01]\./.test(version)) problems.push({ line: 1, message: `OpenAPI ${version} is not supported; Breakline reads 3.0 and 3.1.` })
  const info = isObj(root.info) ? root.info : {}
  const line = (path: Path) => {
    let node: unknown = doc.contents
    let found = node
    for (const k of path) {
      if (isMap(node)) node = node.items.find((p) => (p.key as { value?: unknown })?.value === k)?.value
      else if (isSeq(node) && typeof k === 'number') node = node.items[k]
      else node = undefined
      if (!node) break
      found = node
    }
    const range = (found as { range?: [number, number, number] })?.range
    return range ? lines.linePos(range[0]).line : 1
  }
  return { root: root as Obj, version, title: typeof info.title === 'string' ? info.title : '', problems, line }
}

/** Follows a local `$ref` ("#/components/schemas/Order"), returning the target and its path. */
export function deref(root: Obj, v: Json | undefined, path: Path, seen = new Set<string>()): { value: Json | undefined; path: Path } {
  let value = v
  let at = path
  while (isObj(value) && typeof value.$ref === 'string') {
    const ref = value.$ref
    if (!ref.startsWith('#/') || seen.has(ref)) return { value: undefined, path: at }
    seen.add(ref)
    const parts = ref
      .slice(2)
      .split('/')
      .map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'))
    let cur: Json | undefined = root
    for (const p of parts) cur = isObj(cur) ? cur[p] : undefined
    value = cur
    at = parts
  }
  return { value, path: at }
}
