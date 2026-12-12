import { ChevronDown, FileText, Link2, MessageSquareText } from 'lucide-react'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { EXAMPLES, compare, fromFragment, type Pair } from '@breakline/core'
import { Changes } from './components/Changes.tsx'
import { Chart } from './components/Chart.tsx'
import { DocPanel } from './components/Inputs.tsx'
import { ExplainPanel, SharePanel } from './components/Panels.tsx'
import { Changelog, VerdictBand } from './components/Verdict.tsx'

const FIRST = EXAMPLES[0]!

function exampleFromUrl(): string | null {
  const id = new URLSearchParams(location.search).get('e')
  return EXAMPLES.some((e) => e.id === id) ? id : null
}

export function App() {
  const shared = location.hash.startsWith('#b=')
  const startId = exampleFromUrl() ?? (shared ? null : FIRST.id)
  const start = EXAMPLES.find((e) => e.id === startId)
  const [docs, setDocs] = useState<Pair>({ old: start?.old ?? '', new: start?.new ?? '' })
  const [exampleId, setExampleId] = useState<string | null>(startId)
  const [open, setOpen] = useState<string | null>(null)
  const [lit, setLit] = useState<number | null>(null)
  const [tab, setTab] = useState<'share' | 'explain'>('share')
  const [menu, setMenu] = useState(false)
  const [loadError, setLoadError] = useState('')
  const tabsRef = useRef<HTMLElement>(null)

  const deferred = useDeferredValue(docs)
  const report = useMemo(() => compare(deferred.old, deferred.new), [deferred])

  useEffect(() => {
    if (!shared) return
    void fromFragment(location.hash).then((v) => (v === null ? setLoadError('This link could not be read. It may have been cut short when it was copied.') : setDocs(v)))
  }, [shared])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => !(e.target as Element).closest('.menu-wrap') && setMenu(false)
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [menu])

  useEffect(() => {
    if (open && !report.ops.includes(open)) setOpen(null)
  }, [report, open])

  const edit = (patch: Partial<Pair>) => {
    setDocs((d) => ({ ...d, ...patch }))
    setExampleId(null)
    setLit(null)
  }

  const openExample = (id: string) => {
    const e = EXAMPLES.find((x) => x.id === id)!
    setDocs({ old: e.old, new: e.new })
    setExampleId(id)
    setOpen(null)
    setLit(null)
    setMenu(false)
    history.replaceState(null, '', `/?e=${id}`)
  }

  const openOp = (op: string | null) => {
    setOpen(op)
    setLit(null)
    if (op) requestAnimationFrame(() => document.getElementById('changes')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const cite = useCallback(
    (n: number) => {
      setOpen(null)
      setLit(n)
      requestAnimationFrame(() => document.getElementById(`change-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    },
    [],
  )

  const openTab = (t: 'share' | 'explain') => {
    setTab(t)
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const example = EXAMPLES.find((e) => e.id === exampleId)
  const has = report.verdict !== 'empty'

  return (
    <div className="app">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="Breakline home">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="1.5" y="8" width="7" height="8" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <rect x="8.5" y="10.5" width="7" height="3" fill="currentColor" />
            <rect x="15.5" y="6" width="7" height="12" fill="currentColor" />
          </svg>
          Breakline
        </a>
        <p className="tagline">See which clients an API change breaks</p>
        <nav className="topbar-actions" aria-label="Page actions">
          <div className="menu-wrap">
            <button type="button" className="btn btn-bar" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu((m) => !m)}>
              Examples <ChevronDown size={16} aria-hidden="true" />
            </button>
            {menu && (
              <ul className="menu" onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
                {EXAMPLES.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => openExample(e.id)} autoFocus={e.id === FIRST.id}>
                      <strong>{e.title}</strong>
                      <span>{e.story}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" className="btn btn-bar" onClick={() => openTab('share')} disabled={!has}>
            <Link2 size={16} aria-hidden="true" /> Share
          </button>
          <button type="button" className="btn btn-bar" onClick={() => openTab('explain')} disabled={!has || !report.changes.length}>
            <MessageSquareText size={16} aria-hidden="true" /> Explain
          </button>
        </nav>
      </header>

      <main className="work">
        {loadError && (
          <p className="form-error page-error" role="alert">
            {loadError}
          </p>
        )}
        <div className="col-left">
          <DocPanel id="old" title="In use now" hint="The version clients are built against." value={docs.old} spec={report.old} onChange={(v) => edit({ old: v })} />
          <DocPanel id="new" title="Proposed" hint="The version you want to ship." value={docs.new} spec={report.new} onChange={(v) => edit({ new: v })} />
          {example && (
            <p className="example-story">
              <FileText size={14} aria-hidden="true" /> Example with a made-up API: {example.story}
            </p>
          )}
          {has && (
            <section className="panel tabs" ref={tabsRef} aria-label="Share and explain">
              <div className="tablist" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'share'} className={tab === 'share' ? 'is-on' : ''} onClick={() => setTab('share')}>
                  Share
                </button>
                <button type="button" role="tab" aria-selected={tab === 'explain'} className={tab === 'explain' ? 'is-on' : ''} onClick={() => setTab('explain')}>
                  Explain
                </button>
              </div>
              {tab === 'share' ? <SharePanel inputs={deferred} /> : <ExplainPanel report={report} onFinding={cite} />}
            </section>
          )}
        </div>
        <div className="col-right">
          {!has ? (
            <section className="panel empty-state">
              <h2>Paste two versions of an API to see who breaks</h2>
              <p>Put the OpenAPI document clients use now on the left and the proposed one below it, or open one of the examples.</p>
            </section>
          ) : (
            <>
              <VerdictBand report={report} />
              {report.changes.length > 0 && <Chart report={report} open={open} onOpen={openOp} />}
              {report.changes.length > 0 && <Changes report={report} open={open} lit={lit} onAll={() => setOpen(null)} />}
              {report.changes.length > 0 && <Changelog report={report} />}
            </>
          )}
        </div>
      </main>
      <footer className="footer">
        <p>Breakline compares what old clients send with what the new API accepts, and what the new API returns with what old clients can read. It follows local references, works offline, and never sends your documents anywhere unless you share or explain.</p>
      </footer>
    </div>
  )
}
