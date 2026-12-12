import { describe, expect, it } from 'vitest'
import { EXAMPLES, changelog, compare, compareSchemas, fromFragment, readSpec, toFragment } from '../src/index.ts'

const pair = (id: string) => EXAMPLES.find((e) => e.id === id)!
const run = (id: string) => compare(pair(id).old, pair(id).new)
const find = (id: string, op: string, text: string) => run(id).changes.find((c) => c.op === op && c.title.includes(text))

describe('the asymmetry', () => {
  const tight = { type: 'string', maxLength: 10 }
  const loose = { type: 'string', maxLength: 50 }
  it('breaks clients when what they send gets tighter, not looser', () => {
    expect(compareSchemas('request', {}, {}, loose, tight, [], [])[0]!.level).toBe('breaking')
    expect(compareSchemas('request', {}, {}, tight, loose, [], [])).toEqual([])
  })

  it('warns when what they read gets looser, not tighter', () => {
    expect(compareSchemas('response', {}, {}, tight, loose, [], [])[0]!.level).toBe('risky')
    expect(compareSchemas('response', {}, {}, loose, tight, [], [])).toEqual([])
  })

  it('treats a new enum value as safe to send but risky to read', () => {
    const a = { type: 'string', enum: ['a', 'b'] }
    const b = { type: 'string', enum: ['a', 'b', 'c'] }
    expect(compareSchemas('request', {}, {}, a, b, [], [])[0]!.level).toBe('safe')
    expect(compareSchemas('response', {}, {}, a, b, [], [])[0]!.level).toBe('risky')
  })

  it('accepts integer where number was sent, but not number where integer was read', () => {
    expect(compareSchemas('request', {}, {}, { type: 'integer' }, { type: 'number' }, [], [])).toEqual([])
    expect(compareSchemas('response', {}, {}, { type: 'integer' }, { type: 'number' }, [], [])[0]!.level).toBe('breaking')
  })

  it('reads 3.0 nullable and 3.1 type arrays the same way', () => {
    const changes = compareSchemas('response', {}, {}, { type: 'string' }, { type: ['string', 'null'] }, [], [])
    expect(changes[0]!.title).toContain('can now be null')
    expect(compareSchemas('response', {}, {}, { type: 'string', nullable: true }, { type: ['string', 'null'] }, [], [])).toEqual([])
  })
})

describe('the orders example', () => {
  it('finds what the spec promises, with lines', () => {
    const r = run('orders')
    const required = find('orders', 'POST /orders', 'customer_id')!
    expect(required.level).toBe('breaking')
    expect(required.side).toBe('request')
    expect(required.newLine).toBe(73)
    expect(find('orders', 'GET /orders/{orderId}', 'on_hold')!.level).toBe('risky')
    expect(find('orders', 'GET /orders/{orderId}', 'Path parameter renamed')!.level).toBe('safe')
    expect(find('orders', 'POST /orders', 'Response 200 was removed')!.level).toBe('breaking')
    expect(find('orders', 'DELETE /orders/{id}', 'removed')!.oldLine).toBe(62)
    expect(r.bump).toBe('major')
    expect(r.verdict).toBe('breaking')
  })

  it('does not call a new optional query parameter breaking', () => {
    expect(find('orders', 'GET /orders', 'placed_after')!.level).toBe('safe')
  })

  it('writes a changelog grouped by level and operation', () => {
    const md = changelog(run('orders'))
    expect(md).toContain('Suggested version bump: **major**.')
    expect(md.indexOf('### Breaking')).toBeLessThan(md.indexOf('### Safe'))
    expect(md).toContain('- `POST /orders`')
  })
})

describe('other examples', () => {
  it('calls additions a minor release', () => {
    const r = run('profiles')
    expect(r.counts).toEqual({ breaking: 0, risky: 0, safe: 4 })
    expect(r.bump).toBe('minor')
  })

  it('stops at a recursive schema instead of unrolling it', () => {
    const r = run('catalog')
    expect(r.changes.length).toBe(3)
    expect(r.changes.every((c) => !c.field.includes('children[].children'))).toBe(true)
  })

  it('finds nothing between a document and itself', () => {
    const r = compare(pair('orders').old, pair('orders').old)
    expect(r.verdict).toBe('same')
    expect(r.bump).toBe('none')
  })
})

describe('input problems', () => {
  it('refuses Swagger 2.0 and broken YAML with a reason', () => {
    expect(readSpec('swagger: "2.0"\npaths: {}\n').problems[0]!.message).toMatch(/Swagger 2.0/)
    expect(readSpec('openapi: 3.0.0\npaths: [\n').problems.length).toBeGreaterThan(0)
    expect(compare('', pair('orders').new).verdict).toBe('empty')
  })

  it('ignores a $ref it cannot follow instead of failing', () => {
    const doc = (ref: string) => `openapi: 3.0.0\ninfo: {title: x, version: '1'}\npaths:\n  /a:\n    get:\n      responses:\n        '200':\n          description: ok\n          content:\n            application/json:\n              schema:\n                $ref: '${ref}'\n`
    expect(compare(doc('#/components/schemas/Missing'), doc('https://example.com/s.yaml')).changes).toEqual([])
  })
})

describe('share', () => {
  it('round-trips both documents through the fragment', async () => {
    const p = { old: pair('profiles').old, new: pair('profiles').new }
    expect(await fromFragment('#' + (await toFragment(p)))).toEqual(p)
  })
})
