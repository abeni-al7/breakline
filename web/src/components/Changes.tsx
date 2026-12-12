import type { Report } from '@breakline/core'
import { LEVEL_WORD, ordered } from '../lib/view.ts'
import { Coded } from './Coded.tsx'

const SIDE = { request: 'Clients sending', response: 'Clients reading', operation: 'The operation' } as const

export function Changes({ report, open, lit, onAll }: { report: Report; open: string | null; lit: number | null; onAll: () => void }) {
  const ops = open ? [open] : report.ops
  const list = ordered(report)
  return (
    <section className="panel" id="changes" aria-labelledby="changes-h">
      <div className="panel-head">
        <h2 id="changes-h" className="panel-title">
          {open ? <span className="mono">{open}</span> : 'Every change'} <span className="count">{open ? report.changes.filter((c) => c.op === open).length : report.changes.length}</span>
        </h2>
        {open && (
          <button type="button" className="btn btn-quiet" onClick={onAll}>
            Show every operation
          </button>
        )}
      </div>
      {ops.map((op) => (
        <div key={op} className="op-group">
          {!open && <h3 className="op-title mono">{op}</h3>}
          <ol className="changes">
            {list.map((c, i) =>
              c.op !== op ? null : (
                <li key={c.id} id={`change-${i + 1}`} className={`change is-${c.level}${lit === i + 1 ? ' is-lit' : ''}`}>
                  <p className="change-head">
                    <span className="change-n mono">C{i + 1}</span>
                    <span className={`grade grade-${c.level}`}>{LEVEL_WORD[c.level]}</span>
                    <span className="change-side">{SIDE[c.side]}</span>
                  </p>
                  <p className="change-title">
                    <Coded text={c.title} />
                  </p>
                  <p className="change-detail">{c.detail}</p>
                  <p className="change-where">
                    <span>{c.where}</span>
                    {c.oldLine ? <span className="mono">in use, line {c.oldLine}</span> : null}
                    {c.newLine ? <span className="mono">proposed, line {c.newLine}</span> : null}
                  </p>
                </li>
              ),
            )}
          </ol>
        </div>
      ))}
    </section>
  )
}
