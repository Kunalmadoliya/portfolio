import { useEffect, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { PROFILE, PROJECTS } from '@/content'
import { ResumePopover } from './ResumePopover'

type Part = string | { cite: number }

const ANSWER: Part[] = [
  "Hi, I'm Kunal. I build AI apps for problems I've run into myself.",
  { cite: 1 },
  ' Google Forms felt slow, so I made a form builder that writes the whole form from one sentence. Nobody wanted to read a thick policy booklet, so I made an app you can just ask, and it shows you the exact page.',
  { cite: 2 },
  ' I write about what I learn along the way.',
  { cite: 3 },
]

const SOURCES = [
  { n: 1, href: '#work', title: 'Work', note: `${PROJECTS.length} apps, ${PROJECTS.filter((p) => p.demo).length} of them live` },
  { n: 2, href: '/work', title: 'Projects', note: 'FillTheForm, PolicyExtract and more' },
  { n: 3, href: '/blog', title: 'Writing', note: 'Articles on AI and the web' },
]

type Token = { text: string } | { cite: number }

function tokenize(parts: Part[]): Token[] {
  const out: Token[] = []
  for (const p of parts) {
    if (typeof p === 'string') {
      for (const m of p.match(/\s*\S+/g) ?? []) out.push({ text: m })
    } else out.push(p)
  }
  return out
}

export function Hero({ articleCount }: { articleCount: number }) {
  const tokens = useMemo(() => tokenize(ANSWER), [])
  const [shown, setShown] = useState(tokens.length)
  const [live, setLive] = useState(false)
  const done = shown >= tokens.length

  useEffect(() => {
    setLive(true)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setShown(0)
    let i = 0
    let timer = 0
    const step = () => {
      i += Math.random() < 0.35 ? 2 : 1
      setShown(Math.min(i, tokens.length))
      if (i < tokens.length) timer = window.setTimeout(step, 26 + Math.random() * 34)
    }
    timer = window.setTimeout(step, 220)
    return () => window.clearTimeout(timer)
  }, [tokens.length])

  return (
    <section id="top" className="hero wrap" aria-labelledby="hero-name">
      <Link to="/journey" className="whats-new" data-hover>
        <span className="new-tag">New</span>
        <span className="whats-new-text">My 2027 plans. Can I do this?</span>
      </Link>
      <div className="message">
        <img
          className="avatar"
          src={PROFILE.avatarHero}
          alt="Pixel-art portrait of Kunal giving a thumbs up"
          width={160}
          height={160}
          fetchPriority="high"
          decoding="async"
        />

      <div>
      <h1 id="hero-name" className="hero-name">
        <strong>Kunal Madoliya</strong>
        <span className="wide-only">,</span> AI engineer building RAG apps and AI agents
      </h1>
      <p id="hero-answer" className={`answer${live ? ' live' : ''}`}>
        <span className="sr-only">{ANSWER.map((p) => (typeof p === 'string' ? p : '')).join('')}</span>
        {tokens.map((t, i) => {
          const visible = i < shown
          const isLast = i === shown - 1 && !done
          if ('cite' in t) {
            const src = SOURCES[t.cite - 1]
            return (
              <a
                key={i}
                href={src.href}
                className={`cite${visible ? '' : ' pending'}${isLast ? ' caret' : ''}`}
                aria-hidden="true"
                tabIndex={-1}
                data-hover
              >
                {t.cite}
              </a>
            )
          }
          return (
            <span key={i} aria-hidden="true" className={`${visible ? '' : 'pending'}${isLast ? ' caret' : ''}`}>
              {t.text}
            </span>
          )
        })}
      </p>
      </div>
      </div>

      <div className={`hero-foot${live && done ? ' in' : ''}`}>
        <ol className="sources" aria-label="Sources">
          {SOURCES.map((s) => (
            <li key={s.n}>
              <a href={s.href} data-hover>
                <span className="source-n">{s.n}</span>
                <span className="source-title">{s.title}</span>
                <span className="source-note">
                  {s.n === 3 && articleCount > 0 ? `${articleCount} articles on AI and the web` : s.note}
                </span>
              </a>
            </li>
          ))}
        </ol>
        <div className="hero-actions">
          <a className="btn btn-solid" href={`mailto:${PROFILE.email}`} data-hover>
            Email me
          </a>
          <ResumePopover />
        </div>
      </div>
    </section>
  )
}
