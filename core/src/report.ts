// The comparison, the version bump it calls for, and a changelog.

import { diffSpecs, type Change } from './diff.ts'
import { readSpec, type Spec } from './spec.ts'

export interface Report {
  old: Spec
  new: Spec
  changes: Change[]
  counts: { breaking: number; risky: number; safe: number }
  bump: 'major' | 'minor' | 'patch' | 'none'
  verdict: 'empty' | 'breaking' | 'risky' | 'safe' | 'same'
  /** Operations with at least one change, in the order they first appear. */
  ops: string[]
}

export const VERDICT_TEXT: Record<Report['verdict'], { title: string; line: string }> = {
  empty: { title: 'Paste two versions of the API', line: 'The version clients use now on the left, the proposed one on the right.' },
  breaking: { title: 'This change breaks existing clients', line: 'Clients built against the current version will be rejected or misread a response after this ships.' },
  risky: { title: 'Some clients may break', line: 'Nothing is rejected outright, but clients that rely on exact values or statuses can fail.' },
  safe: { title: 'Existing clients keep working', line: 'Everything that changed is an addition old clients can ignore.' },
  same: { title: 'No change to the contract', line: 'The operations, parameters, bodies and responses are the same.' },
}

export function compare(oldText: string, newText: string): Report {
  const a = readSpec(oldText)
  const b = readSpec(newText)
  const ok = a.version && b.version
  const changes = ok ? diffSpecs(a, b) : []
  const counts = { breaking: 0, risky: 0, safe: 0 }
  for (const c of changes) counts[c.level]++
  const bump = counts.breaking ? 'major' : counts.risky || changes.some((c) => c.level === 'safe' && /added|New optional|also accepts/.test(c.title)) ? 'minor' : changes.length ? 'patch' : 'none'
  const verdict: Report['verdict'] = !ok ? 'empty' : counts.breaking ? 'breaking' : counts.risky ? 'risky' : changes.length ? 'safe' : 'same'
  const ops = [...new Set(changes.map((c) => c.op))]
  return { old: a, new: b, changes, counts, bump, verdict, ops }
}

const LEVEL_WORD = { breaking: 'Breaking', risky: 'May break some clients', safe: 'Safe' }
const plain = (s: string) => s.replace(/`/g, '')

/** A markdown changelog grouped by level, then operation. */
export function changelog(r: Report): string {
  const out: string[] = [`## ${r.new.title || 'API'} ${r.new.root.info && typeof (r.new.root.info as Record<string, unknown>).version === 'string' ? (r.new.root.info as Record<string, string>).version : ''}`.trimEnd(), '', `Suggested version bump: **${r.bump}**.`]
  for (const level of ['breaking', 'risky', 'safe'] as const) {
    const items = r.changes.filter((c) => c.level === level)
    if (!items.length) continue
    out.push('', `### ${LEVEL_WORD[level]}`, '')
    for (const op of [...new Set(items.map((c) => c.op))]) {
      out.push(`- \`${op}\``)
      for (const c of items.filter((x) => x.op === op)) out.push(`  - ${c.title}${c.where !== 'operation' ? ` (${c.where})` : ''}`)
    }
  }
  return out.join('\n') + '\n'
}

export function textReport(r: Report, markdown = false): string {
  if (markdown) return changelog(r)
  const v = VERDICT_TEXT[r.verdict]
  const out = [v.title.toUpperCase(), v.line, '', `${r.counts.breaking} breaking, ${r.counts.risky} may break, ${r.counts.safe} safe. Suggested bump: ${r.bump}.`, '']
  for (const c of r.changes) out.push(`[${c.level}] ${c.op}  ${c.where}: ${plain(c.title)}${c.newLine ? ` (new line ${c.newLine})` : c.oldLine ? ` (old line ${c.oldLine})` : ''}`)
  for (const p of [...r.old.problems.map((p) => ({ ...p, f: 'old' })), ...r.new.problems.map((p) => ({ ...p, f: 'new' }))].slice(0, 6)) out.push(`${p.f} line ${p.line}: ${p.message}`)
  return out.join('\n') + '\n'
}
