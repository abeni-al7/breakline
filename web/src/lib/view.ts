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

/** Changes in the order the page lists them (by operation), so C numbers read top to bottom. */
export function ordered(r: Report): Change[] {
  return r.ops.flatMap((op) => r.changes.filter((c) => c.op === op))
}

/** The count beside a gauge and the sentence a screen reader hears for it. */
export function gaugeCount(changes: Change[]): { shown: string; spoken: string } {
  const state = gauge(changes)
  const total = changes.length
  const breaking = changes.filter((c) => c.level === 'breaking').length
  const risky = changes.filter((c) => c.level === 'risky').length
  if (state === 'nogo') return { shown: `${breaking} of ${total}`, spoken: `No go: ${breaking} of ${total} changes break old clients` }
  if (state === 'check') return { shown: `${risky} of ${total}`, spoken: `Check: ${risky} of ${total} changes may break some clients` }
  if (state === 'go') return { shown: String(total), spoken: `Go: ${total} safe ${total === 1 ? 'change' : 'changes'}` }
  return { shown: '', spoken: 'Unchanged' }
}

const RANK = { none: 0, patch: 1, minor: 2, major: 3 } as const

/** What the documents' own info.version numbers declare, compared with the bump the changes need. */
export function declared(r: Report): { from: string; to: string; bump: keyof typeof RANK; short: boolean } | null {
  const v = (s: typeof r.old) => (s.root.info && typeof (s.root.info as Record<string, unknown>).version === 'string' ? String((s.root.info as Record<string, unknown>).version) : '')
  const from = v(r.old)
  const to = v(r.new)
  const a = /^v?(\d+)\.(\d+)\.(\d+)/.exec(from)
  const b = /^v?(\d+)\.(\d+)\.(\d+)/.exec(to)
  if (!a || !b) return null
  const bump = b[1] !== a[1] ? 'major' : b[2] !== a[2] ? 'minor' : b[3] !== a[3] ? 'patch' : 'none'
  return { from, to, bump, short: RANK[bump] < RANK[r.bump] }
}

export const GAUGE_WORD: Record<Gauge, string> = { nogo: 'No go', check: 'Check', go: 'Go', none: 'Unchanged' }
export const LEVEL_WORD = { breaking: 'Breaks clients', risky: 'May break some', safe: 'Safe' } as const
