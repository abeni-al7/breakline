#!/usr/bin/env node
// breakline diff <old.yaml> <new.yaml> [--format text|markdown|json] [--fail-on breaking|risky|never]

import { readFileSync } from 'node:fs'
import { compare, textReport } from './index.ts'

const USAGE = 'usage: breakline diff <old.yaml> <new.yaml> [--format text|markdown|json] [--fail-on breaking|risky|never]'

function main(argv: string[]): number {
  const [cmd, a, b, ...rest] = argv
  const opts: Record<string, string> = {}
  for (let i = 0; i < rest.length; i += 2) {
    if (!rest[i]?.startsWith('--') || rest[i + 1] === undefined) return usage()
    opts[rest[i]!.slice(2)] = rest[i + 1]!
  }
  if (cmd !== 'diff' || !a || !b) return usage()
  const failOn = opts['fail-on'] ?? 'breaking'
  if (!['breaking', 'risky', 'never'].includes(failOn)) return usage()
  const r = compare(readFileSync(a === '-' ? 0 : a, 'utf8'), readFileSync(b, 'utf8'))
  if (opts.format === 'json') console.log(JSON.stringify({ verdict: r.verdict, bump: r.bump, counts: r.counts, changes: r.changes }, null, 2))
  else process.stdout.write(textReport(r, opts.format === 'markdown'))
  if (r.verdict === 'empty') return 2
  if (failOn === 'never') return 0
  return r.counts.breaking || (failOn === 'risky' && r.counts.risky) ? 1 : 0
}

function usage(): number {
  console.error(USAGE)
  return 2
}

process.exitCode = main(process.argv.slice(2))
