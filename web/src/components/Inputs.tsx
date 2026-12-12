import { useRef } from 'react'
import { INPUT_LIMIT, type Spec } from '@breakline/core'

export function DocPanel({ id, title, hint, value, spec, onChange }: { id: string; title: string; hint: string; value: string; spec: Spec; onChange: (v: string) => void }) {
  const file = useRef<HTMLInputElement>(null)
  const read = async (f: File | undefined) => {
    if (!f || f.size > INPUT_LIMIT) return
    onChange(await f.text())
  }
  return (
    <section
      className={`panel p-${id}`}
      aria-labelledby={`${id}-h`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        void read(e.dataTransfer.files[0])
      }}
    >
      <h2 id={`${id}-h`} className="panel-title">
        {title}
        {spec.version && (
          <span className="doc-meta mono">
            {spec.title ? `${spec.title}, ` : ''}OpenAPI {spec.version}
          </span>
        )}
      </h2>
      <div className="panel-body">
        <label className="visually-hidden" htmlFor={`${id}-input`}>
          {title}
        </label>
        <textarea id={`${id}-input`} className="code-input" spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off" value={value} onChange={(e) => onChange(e.target.value)} placeholder={'openapi: 3.1.0\ninfo:\n  title: …\npaths:\n  …'} aria-describedby={`${id}-hint`} />
        <p id={`${id}-hint`} className="hint">
          {hint} YAML or JSON. Drop a file here or{' '}
          <button type="button" className="link-btn" onClick={() => file.current?.click()}>
            choose one
          </button>
          .
        </p>
        <input ref={file} type="file" accept=".yml,.yaml,.json" hidden onChange={(e) => void read(e.target.files?.[0])} />
        {spec.problems.length > 0 && (
          <ul className="problems" aria-label={`Problems reading ${title}`}>
            {spec.problems.slice(0, 5).map((p, i) => (
              <li key={i}>
                <span className="mono">line {p.line}</span> {p.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
