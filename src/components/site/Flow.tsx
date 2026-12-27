import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { cue } from '@/lib/feedback'
import type { Project } from '@/content'

const STEP_MS = 1500

export function Flow({ name, stages }: { name: string; stages: Project['pipeline'] }) {
  const reduce = useReducedMotion()
  const [at, setAt] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [held, setHeld] = useState(false)
  const last = stages.length - 1

  useEffect(() => {
    if (reduce || !playing || held || at >= last) return
    const t = window.setTimeout(() => setAt(at + 1), STEP_MS)
    return () => window.clearTimeout(t)
  }, [reduce, playing, held, at, last])

  return (
    <div
      className="flow"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <h3 className="flow-title">How it works</h3>
      <div className="flow-road">
        <span className="flow-line" style={{ left: `${50 / stages.length}%`, right: `${50 / stages.length}%` }} aria-hidden="true">
          <i style={{ transform: `scaleX(${last ? at / last : 1})` }} />
        </span>
        <ol className="flow-stops" aria-label={`How ${name} works, step by step`}>
          {stages.map((s, i) => (
            <li key={s.name}>
              <button
                type="button"
                className={`flow-stop${i < at ? ' is-past' : ''}${i === at ? ' is-now' : ''}`}
                aria-current={i === at ? 'step' : undefined}
                data-cue="none"
                data-hover
                onClick={() => {
                  cue('press')
                  setPlaying(false)
                  setAt(i)
                }}
              >
                <span className="flow-dot" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="flow-name">{s.name}</span>
                <span className="sr-only">: {s.detail}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <p className="flow-detail" aria-hidden="true">
        <span key={at}>
          <b>{stages[at].name}.</b> {stages[at].detail}.
        </span>
      </p>
    </div>
  )
}
