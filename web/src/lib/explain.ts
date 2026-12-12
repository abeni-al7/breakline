// The Explain prompt: the changes, numbered so the answer can cite them. The documents stay in the tab.

import { VERDICT_TEXT, type Report } from '@breakline/core'
import { ordered } from './view.ts'

export function buildPrompt(r: Report): string {
  const lines = ['You are helping an engineer review a change to an HTTP API described by OpenAPI.', `Verdict: ${VERDICT_TEXT[r.verdict].title}. Suggested version bump: ${r.bump}.`, 'Changes (C number, grade, operation, where, what):']
  ordered(r).forEach((c, i) => lines.push(`C${i + 1} (${c.level}) ${c.op}, ${c.where}: ${c.title}. ${c.detail}`.replaceAll('`', '')))
  lines.push(
    '',
    'In plain English, under 160 words:',
    '1. Which existing clients break and how (clients sending requests, clients reading responses), citing changes as [C1], [C2].',
    '2. What to change in the API or the release to avoid it (keep the old field, add instead of change, version the endpoint).',
    'Cite only changes that exist. No headings, no bold.',
  )
  return lines.join('\n')
}

export function citations(text: string, count: number): { known: number[]; unknown: number[] } {
  const seen = new Set<number>()
  for (const m of text.matchAll(/\bC(\d{1,3})\b/g)) seen.add(Number(m[1]))
  const all = [...seen].sort((a, b) => a - b)
  return { known: all.filter((n) => n >= 1 && n <= count), unknown: all.filter((n) => n < 1 || n > count) }
}
