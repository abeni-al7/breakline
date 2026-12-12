import type { Change, Report } from '@breakline/core'

export type Gauge = 'nogo' | 'check' | 'go' | 'none'

export interface Row {
  op: string
  sending: Change[]
  reading: Change[]
}

/** One row per changed operation; operation-level changes (removed, new security) count against sending. */
export function rows(r: Report): Row[] {
  return r.ops.map((op) => {
    const mine = r.changes.filter((c) => c.op === op)
    return { op, sending: mine.filter((c) => c.side !== 'response'), reading: mine.filter((c) => c.side === 'response') }
  })
}

export function gauge(changes: Change[]): Gauge {
  if (!changes.length) return 'none'
  if (changes.some((c) => c.level === 'breaking')) return 'nogo'
  if (changes.some((c) => c.level === 'risky')) return 'check'
  return 'go'
}

export const GAUGE_WORD: Record<Gauge, string> = { nogo: 'No go', check: 'Check', go: 'Go', none: 'Unchanged' }
export const LEVEL_WORD = { breaking: 'Breaks clients', risky: 'May break some', safe: 'Safe' } as const
