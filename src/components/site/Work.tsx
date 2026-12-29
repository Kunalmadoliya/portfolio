import { useState } from 'react'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import { Link } from '@tanstack/react-router'
import { PROJECTS } from '@/content'
import type { Project } from '@/content'
import { Flow } from './Flow'
import { cue } from '@/lib/feedback'

const PER_PAGE = 4
const PAGES = Math.ceil(PROJECTS.length / PER_PAGE)

export function Work() {
  const [page, setPage] = useState(1)
  const [open, setOpen] = useState<string | null>(null)

  const goTo = (p: number) => {
    cue('press')
    setOpen(null)
    setPage(p)
  }

  return (
    <section id="work" className="section wrap" aria-labelledby="work-title">
      <div className="section-head">
        <h2 id="work-title">Work</h2>
        <p className="section-note">
          {PROJECTS.length} apps I’ve built. Open one to see how it works.
        </p>
      </div>

      <ul className="projects">
        {PROJECTS.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p) => (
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

      <ul className="project-grid">
        {PROJECTS.slice(0, PER_PAGE).map((p) => (
          <li key={p.slug}>
            <Link to="/work/$slug" params={{ slug: p.slug }}>
              <img src={p.preview} alt="" loading="lazy" decoding="async" width={800} height={500} />
              <span className="grid-name">{p.name}</span>
              <span className="grid-note">{p.summary}</span>
            </Link>
          </li>
        ))}
      </ul>

      <nav className="pager" aria-label="Project pages">
        <button type="button" className="btn" disabled={page === 1} onClick={() => goTo(page - 1)} data-cue="none" data-hover>
          Previous
        </button>
        <ol className="pages">
          {Array.from({ length: PAGES }, (_, i) => i + 1).map((p) => (
            <li key={p}>
              <button type="button" className="page" aria-label={`Page ${p}`} aria-current={p === page ? 'page' : undefined} onClick={() => goTo(p)} data-cue="none" data-hover>
                {p}
                {p === page && <span className="page-dot" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="btn" disabled={page === PAGES} onClick={() => goTo(page + 1)} data-cue="none" data-hover>
          Next
        </button>
      </nav>
      <p className="all-projects">
        <Link to="/work" className="more" data-hover>
          See all {PROJECTS.length} projects
        </Link>
      </p>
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
          <m.div
            id={panelId}
            className="project-panel"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <div className="panel-inner">
              <div className="panel-top">
                <div className="panel-story">
                  <p className="problem">{project.why}</p>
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
                    <Link className="btn" to="/work/$slug" params={{ slug: project.slug }} data-hover>
                      More about {project.name}
                    </Link>
                  </div>
                </div>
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
              </div>

              <Flow name={project.name} stages={project.pipeline} />

              <ul className="built">
                {project.results.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </li>
  )
}
