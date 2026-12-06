import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { MANUAL_STATS, PROFILE } from '@/content'
import type { Stats } from '@/lib/data'
import { SocialTile, type Social } from './SocialIcon'

type Figure = { value: number | string; label: string }

type Platform = {
  icon: Social
  name: string
  handle: string
  href: string
  cta: string
  short: string
  live: boolean
  figures: Figure[]
}

function CountUp({ value }: { value: number | string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const reduce = useReducedMotion()
  const [shown, setShown] = useState<number | string>(value)

  useEffect(() => {
    if (!inView || reduce || typeof value !== 'number' || value < 2) return
    const start = performance.now()
    const dur = 900
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur)
      setShown(Math.round(value * (1 - (1 - t) ** 3)))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, reduce, value])

  return (
    <span ref={ref} className="fig-value">
      {typeof shown === 'number' ? shown.toLocaleString('en-IN') : shown}
    </span>
  )
}

function figures(...items: Array<Figure | false | null | undefined | 0 | ''>): Figure[] {
  return items.filter((f): f is Figure => !!f && f.value !== null && f.value !== undefined)
}

export function Dashboard({ stats }: { stats: Stats }) {
  const gh = stats.github
  const dv = stats.devto
  const reduce = useReducedMotion()
  const graphRef = useRef<HTMLDivElement>(null)
  // On narrow screens the graph scrolls sideways; start at the latest months, not January.
  const showLatest = () => {
    const el = graphRef.current
    if (el) el.scrollLeft = el.scrollWidth
  }
  useEffect(showLatest, [])

  const platforms: Platform[] = [
    {
      icon: 'linkedin',
      name: 'LinkedIn',
      handle: 'Kunal Madoliya',
      href: PROFILE.linkedin,
      cta: 'Connect on LinkedIn',
      short: 'Connect',
      live: false,
      figures: figures(
        MANUAL_STATS.linkedinFollowers != null && { value: MANUAL_STATS.linkedinFollowers, label: 'Followers' },
        MANUAL_STATS.linkedinConnections != null && { value: MANUAL_STATS.linkedinConnections, label: 'Connections' },
      ),
    },
    {
      icon: 'x',
      name: 'X',
      handle: PROFILE.xHandle,
      href: PROFILE.x,
      cta: 'Follow on X',
      short: 'Follow',
      live: false,
      figures: figures(
        MANUAL_STATS.xFollowers != null && { value: MANUAL_STATS.xFollowers, label: 'Followers' },
        MANUAL_STATS.xFollowing != null && { value: MANUAL_STATS.xFollowing, label: 'Following' },
      ),
    },
    {
      icon: 'github',
      name: 'GitHub',
      handle: `@${PROFILE.githubUser}`,
      href: PROFILE.github,
      cta: 'Follow on GitHub',
      short: 'Follow',
      live: !!gh,
      figures: figures(
        gh && { value: gh.followers, label: 'Followers' },
        gh && { value: gh.repos, label: 'Public repos' },
      ),
    },
    {
      icon: 'devto',
      name: 'dev.to',
      handle: `@${PROFILE.devtoUser}`,
      href: PROFILE.devto,
      cta: 'Read on dev.to',
      short: 'Read',
      live: !!dv,
      figures: figures(
        dv && { value: dv.articles, label: 'Articles' },
        !!MANUAL_STATS.blogViews && { value: MANUAL_STATS.blogViews, label: 'Article views' },
      ),
    },
  ]

  return (
    <section id="dashboard" className="section wrap" aria-labelledby="dash-title">
      <div className="section-head">
        <h2 id="dash-title">Dashboard</h2>
        <p className="section-note">
          Where I share my work, and how many people follow along.
          <span className="live-badge">
            <i aria-hidden="true" /> GitHub and dev.to update live
          </span>
        </p>
      </div>

      <motion.ul
        className="platforms"
        initial={reduce ? false : 'hidden'}
        whileInView="shown"
        viewport={{ once: true, margin: '-60px' }}
        variants={{ shown: { transition: { staggerChildren: 0.09 } } }}
      >
        {platforms.map((p) => (
          <motion.li
            key={p.name}
            className={`platform platform-${p.icon}`}
            variants={{
              hidden: { opacity: 0, y: 18 },
              shown: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
            }}
          >
            <span className="platform-tile">
              <SocialTile name={p.icon} size={44} />
            </span>
            <div className="platform-id">
              <h3 className="platform-name">{p.name}</h3>
              <p className="platform-handle">{p.handle}</p>
            </div>

            <dl className="figures">
              {p.figures.map((f) => (
                <div key={f.label} className="figure">
                  <dt>{f.label}</dt>
                  <dd>
                    <CountUp value={f.value} />
                  </dd>
                </div>
              ))}
            </dl>

            <a className="platform-cta" href={p.href} target="_blank" rel="noopener noreferrer me" data-hover>
              <span className="cta-long">{p.cta}</span>
              <span className="cta-short" aria-hidden="true">
                {p.short}
              </span>
            </a>
          </motion.li>
        ))}
      </motion.ul>

      <div className="activity">
        <div className="activity-head">
          <h3 className="sub-title">What I shipped this year, day by day</h3>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" data-hover>
            github.com/{PROFILE.githubUser}
          </a>
        </div>
        <div className="activity-graph" ref={graphRef}>
          <img
            onLoad={showLatest}
            src={`https://ghchart.rshah.org/2a3bff/${PROFILE.githubUser}`}
            alt={`GitHub contribution graph for ${PROFILE.githubUser} over the last year`}
            loading="lazy"
            decoding="async"
            width={663}
            height={104}
          />
        </div>
      </div>
    </section>
  )
}
