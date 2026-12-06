import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { PROJECTS, type Project } from '@/content'
import { cue } from '@/lib/feedback'

export function Work() {
  const [open, setOpen] = useState<string | null>(null)

  return (
    <section id="work" className="section wrap" aria-labelledby="work-title">
      <div className="section-head">
        <h2 id="work-title">Work</h2>
        <p className="section-note">
          AI apps I designed and built from start to finish. Open one to see how it works, step by step.
        </p>
      </div>

      <ul className="projects">
        {PROJECTS.map((p) => (
          <ProjectRow
            key={p.slug}
            project={p}
            open={open === p.slug}
            onToggle={() => {
              const next = open === p.slug ? null : p.slug
              cue(next ? 'open' : 'close')
              setOpen(next)
            }}
          />
        ))}
      </ul>

    </section>
  )
}

function ProjectRow({
  project,
  open,
  onToggle,
}: {
  project: Project
  open: boolean
  onToggle: () => void
}) {
  const reduce = useReducedMotion()
  const panelId = `panel-${project.slug}`

  return (
    <li className={`project${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="project-row"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        data-cue="none"
        data-hover
        data-preview={open ? undefined : project.preview}
        data-preview-label={project.demo ? 'Live app' : 'On GitHub'}
      >
        <span className="project-name">{project.name}</span>
        <span className="project-summary">{project.summary}</span>
        <span className="project-kind">{project.kind}</span>
        <span className="project-toggle" aria-hidden="true" />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            className="project-panel"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="panel-inner">
              <p className="problem">{project.why}</p>

              <ol className="pipeline" aria-label={`${project.name} pipeline`}>
                {project.pipeline.map((s, i) => (
                  <motion.li
                    key={s.name}
                    className="stage"
                    initial={reduce ? false : { opacity: 0.25 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.12 + i * 0.07, duration: 0.2 }}
                    data-hover
                  >
                    <span className="stage-n">{String(i + 1).padStart(2, '0')}</span>
                    <span className="stage-name">{s.name}</span>
                    <span className="stage-detail">{s.detail}</span>
                  </motion.li>
                ))}
              </ol>

              <div className="panel-foot">
                <ul className="built">
                  {project.results.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <div className="panel-side">
                <a
                  className="panel-shot"
                  href={project.demo ?? project.code}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cue="none"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <img src={project.preview} alt="" loading="lazy" width={800} height={500} />
                </a>
                <div className="panel-links">
                  {project.demo && (
                    <a className="btn btn-solid" href={project.demo} target="_blank" rel="noopener noreferrer" data-hover>
                      Open live app
                    </a>
                  )}
                  {project.code && (
                    <a className="btn" href={project.code} target="_blank" rel="noopener noreferrer" data-hover>
                      Read the code
                    </a>
                  )}
                </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
}
