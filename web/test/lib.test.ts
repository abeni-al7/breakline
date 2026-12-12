import { describe, expect, it } from 'vitest'
import { EXAMPLES, compare } from '@breakline/core'
import { buildPrompt, citations } from '../src/lib/explain.ts'
import { gauge, rows } from '../src/lib/view.ts'

const orders = compare(EXAMPLES[0]!.old, EXAMPLES[0]!.new)

describe('inspection rows', () => {
  it('splits each operation by side of the wire', () => {
    const byOp = Object.fromEntries(rows(orders).map((r) => [r.op, r]))
    expect(gauge(byOp['POST /orders']!.sending)).toBe('nogo')
    expect(gauge(byOp['GET /orders/{orderId}']!.sending)).toBe('go')
    expect(gauge(byOp['DELETE /orders/{id}']!.reading)).toBe('none')
  })

  it('reads a response with only risky changes as check', () => {
    const profiles = compare(EXAMPLES[1]!.old, EXAMPLES[1]!.new)
    expect(rows(profiles).every((r) => gauge(r.sending) !== 'nogo' && gauge(r.reading) !== 'nogo')).toBe(true)
  })
})

describe('explain', () => {
  it('numbers changes and sends no document text', () => {
    const p = buildPrompt(orders)
    expect(p).toContain('C1 (breaking)')
    expect(p).not.toContain('openapi:')
    expect(p).not.toContain('summary: Place an order')
  })

  it('separates real citations from invented ones', () => {
    expect(citations('See [C2] and C3, also C99.', orders.changes.length)).toEqual({ known: [2, 3], unknown: [99] })
  })
})
