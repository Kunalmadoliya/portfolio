import { useRef } from 'react'
import { m, useReducedMotion, useScroll } from 'framer-motion'
import type { Track } from '@/learn'

export function Roadmap({ track, done }: { track: Track; done: Set<string> }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end end'] })

  return (
    <div className="road" ref={ref}>
      <span className="road-line" aria-hidden="true" />
      <m.span className="road-line road-drawn" style={{ scaleY: reduce ? 1 : scrollYProgress }} aria-hidden="true" />
      <ol className="road-list">
        {track.modules.map((stage) => {
          const n = stage.topics.filter((t) => done.has(t.id)).length
          const state = n === 0 ? 'todo' : n === stage.topics.length ? 'done' : 'doing'
          return (
            <m.li
              key={stage.slug}
              className={`stop stop-${state}`}
              initial={reduce ? false : { opacity: 0.35 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.3 }}
            >
              <span className="stop-node" aria-hidden="true" />
              <div className="stop-head">
                <h3 className="stop-name">{stage.name}</h3>
                <span className="stop-count">
                  {n} of {stage.topics.length} topics done
                </span>
              </div>
              <ul className="stop-topics">
                {stage.topics.map((t) => (
                  <li key={t.id} className={done.has(t.id) ? 'is-done' : undefined}>
                    {t.name}
                    {done.has(t.id) && <span className="sr-only">, done</span>}
                  </li>
                ))}
              </ul>
            </m.li>
          )
        })}
      </ol>
    </div>
  )
}
