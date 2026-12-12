import { VERDICT_TEXT, changelog, type Report } from '@breakline/core'
import { Check, Copy } from 'lucide-react'
import { useCopied } from './useCopied.ts'

export function VerdictBand({ report }: { report: Report }) {
  const v = VERDICT_TEXT[report.verdict]
  const facts: [string, number, string][] = [
    ['Break clients', report.counts.breaking, 'breaking'],
    ['May break some', report.counts.risky, 'risky'],
    ['Safe', report.counts.safe, 'safe'],
  ]
  return (
    <section className={`panel verdict is-${report.verdict}`} aria-labelledby="verdict-h">
      <div className="verdict-text">
        <h2 id="verdict-h">{v.title}</h2>
        <p>{v.line}</p>
      </div>
      <div className="verdict-side">
        <p className="bump">
          <span>Version bump</span>
          <strong className="mono">{report.bump === 'none' ? 'none' : report.bump}</strong>
        </p>
        <dl className="verdict-facts">
          {facts.map(([k, n, level]) => (
            <div key={k} className={n ? `has-${level}` : ''}>
              <dt>{k}</dt>
              <dd className="mono">{n}</dd>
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
