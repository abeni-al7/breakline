import type { Change, Report } from '@breakline/core'
import { GAUGE_WORD, gauge, gaugeCount, rows, type Gauge } from '../lib/view.ts'

/** A plug gauge: a long GO pin, a knurled handle, a short NO GO pin. The lit part is the reading. */
function PlugGauge({ state }: { state: Gauge }) {
  return (
    <svg className={`plug is-${state}`} viewBox="0 0 120 20" aria-hidden="true">
      <rect className="plug-go" x="1" y="6" width="34" height="8" />
      <rect className="plug-handle" x="35" y="3" width="50" height="14" />
      <path className="plug-knurl" d="M41 17 L49 3 M49 17 L57 3 M57 17 L65 3 M65 17 L73 3" />
      <rect className="plug-check" x="74" y="3" width="11" height="14" />
      <rect className="plug-nogo" x="85" y="4" width="34" height="12" />
    </svg>
  )
}

function Cell({ changes, side }: { changes: Change[]; side: string }) {
  const state = gauge(changes)
  const count = gaugeCount(changes)
  return (
    <td className={`gauge-cell is-${state}`}>
      <span className="gauge-side" aria-hidden="true">
        {side}
      </span>
      <span className="gauge" aria-hidden="true">
        <PlugGauge state={state} />
        <span className="gauge-word">{GAUGE_WORD[state]}</span>
        {count.shown && <span className="gauge-count mono">{count.shown}</span>}
      </span>
      <span className="visually-hidden">
        {side}: {count.spoken}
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
