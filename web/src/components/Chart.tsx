import type { Change, Report } from '@breakline/core'
import { GAUGE_WORD, gauge, rows, type Gauge } from '../lib/view.ts'

/** A plug gauge: GO end on the left, NO GO end on the right. Straight lines only. */
function PlugGauge({ state }: { state: Gauge }) {
  return (
    <svg className={`plug is-${state}`} width="112" height="18" viewBox="0 0 112 18" aria-hidden="true">
      <rect className="plug-go" x="1" y="3" width="30" height="12" />
      <rect className="plug-handle" x="31" y="6" width="50" height="6" />
      <rect className="plug-check" x="44" y="6" width="24" height="6" />
      <rect className="plug-nogo" x="81" y="1" width="30" height="16" />
    </svg>
  )
}

function Cell({ changes, side }: { changes: Change[]; side: string }) {
  const state = gauge(changes)
  const breaking = changes.filter((c) => c.level === 'breaking').length
  const risky = changes.filter((c) => c.level === 'risky').length
  const count = breaking || risky || changes.length
  return (
    <td className={`gauge-cell is-${state}`}>
      <span className="gauge">
        <PlugGauge state={state} />
        <span className="gauge-word">{GAUGE_WORD[state]}</span>
        {state !== 'none' && <span className="gauge-count mono">{count}</span>}
      </span>
      <span className="visually-hidden">
        {side}: {GAUGE_WORD[state]}, {changes.length} changes
      </span>
    </td>
  )
}

export function Chart({ report, open, onOpen }: { report: Report; open: string | null; onOpen: (op: string | null) => void }) {
  const list = rows(report)
  return (
    <section className="panel" id="chart" aria-labelledby="chart-h">
      <h2 id="chart-h" className="panel-title">
        Inspection
      </h2>
      <p className="panel-intro">Each changed operation, gauged against clients built for the version in use. No go: old clients stop. Check: some may. Go: they still fit.</p>
      <div className="chart-scroll">
        <table className="chart">
          <colgroup>
            <col className="w-op" />
            <col className="w-gauge" />
            <col className="w-gauge" />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Operation</th>
              <th scope="col">Clients sending</th>
              <th scope="col">Clients reading</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.op} className={open === r.op ? 'is-open' : ''}>
                <th scope="row">
                  <button type="button" className="op-btn mono" aria-expanded={open === r.op} aria-controls="changes" onClick={() => onOpen(open === r.op ? null : r.op)}>
                    <span className="method">{r.op.split(' ')[0]}</span> {r.op.split(' ').slice(1).join(' ')}
                  </button>
                </th>
                <Cell changes={r.sending} side="Clients sending" />
                <Cell changes={r.reading} side="Clients reading" />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
