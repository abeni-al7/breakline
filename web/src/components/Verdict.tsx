import { VERDICT_TEXT, changelog, type Report } from '@breakline/core'
import { Check, Copy } from 'lucide-react'
import { declared } from '../lib/view.ts'
import { useCopied } from './useCopied.ts'

export function VerdictBand({ report }: { report: Report }) {
  const v = VERDICT_TEXT[report.verdict]
  const d = declared(report)
  const facts: [string, number, string][] = [
    ['Breaking changes', report.counts.breaking, 'breaking'],
    ['May break some clients', report.counts.risky, 'risky'],
    ['Safe changes', report.counts.safe, 'safe'],
  ]
  return (
    <section className={`panel verdict is-${report.verdict}`} aria-labelledby="verdict-h">
      <div className="verdict-text">
        <h2 id="verdict-h">{v.title}</h2>
        <p>{v.line}</p>
      </div>
      <div className="verdict-side">
        <div className="bump">
          <p className="bump-line">
            <span>Version bump needed</span>
            <strong className="mono">{report.bump}</strong>
          </p>
          {d && (
            <p className={`bump-declared mono${d.short ? (report.bump === 'major' ? ' is-short is-breaking' : ' is-short') : ''}`}>
              {d.from} to {d.to}, {d.bump === 'none' ? 'unchanged' : `declared ${d.bump}`}
              {d.short && <span>: too small for these changes</span>}
            </p>
          )}
        </div>
        <dl className="verdict-facts">
          {facts.map(([k, n, level]) => (
            <div key={k} className={n ? `has-${level}` : ''}>
              <dd className="mono">{n}</dd>
              <dt>{k}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function Changelog({ report }: { report: Report }) {
  const { copied, copy } = useCopied()
  const text = changelog(report)
  return (
    <section className="panel" id="changelog" aria-labelledby="changelog-h">
      <div className="panel-head">
        <h2 id="changelog-h" className="panel-title">
          Changelog
        </h2>
        <button type="button" className="btn btn-ink" onClick={() => copy(text)}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy markdown'}
        </button>
      </div>
      <pre className="changelog mono">{text}</pre>
    </section>
  )
}
