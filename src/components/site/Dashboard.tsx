import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { MANUAL_STATS, PROFILE } from '@/content'
import type { Stats } from '@/lib/data'

type Metric = { label: string; value: number | string }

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
      const eased = 1 - (1 - t) ** 3
      setShown(Math.round(value * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, reduce, value])

  return (
    <span ref={ref} className="metric-value">
      {typeof shown === 'number' ? shown.toLocaleString('en-IN') : shown}
    </span>
  )
}

function Panel({
  name,
  handle,
  href,
  cta,
  live,
  metrics,
  note,
}: {
  name: string
  handle: string
  href: string
  cta: string
  live: boolean
  metrics: Metric[]
  note?: string
}) {
  return (
    <div className="panel">
      <div className="panel-top">
        <h3 className="panel-name">{name}</h3>
        {live && (
          <span className="live-badge" title="Fetched live from the public API">
            <i aria-hidden="true" /> Live
          </span>
        )}
      </div>
      <p className="panel-handle">{handle}</p>
      {metrics.length > 0 ? (
        <dl className="metrics">
          {metrics.map((m) => (
            <div key={m.label} className="metric">
              <dt>{m.label}</dt>
              <dd>
                <CountUp value={m.value} />
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        note && <p className="panel-note">{note}</p>
      )}
      <a className="panel-cta" href={href} target="_blank" rel="noopener noreferrer me" data-hover>
        {cta}
      </a>
    </div>
  )
}

export function Dashboard({ stats }: { stats: Stats }) {
  const gh = stats.github
  const dv = stats.devto

  const xMetrics: Metric[] = []
  if (MANUAL_STATS.xFollowers) xMetrics.push({ label: 'Followers', value: MANUAL_STATS.xFollowers })
  if (MANUAL_STATS.xFollowing) xMetrics.push({ label: 'Following', value: MANUAL_STATS.xFollowing })

  const liMetrics: Metric[] = []
  if (MANUAL_STATS.linkedinFollowers)
    liMetrics.push({ label: 'Followers', value: MANUAL_STATS.linkedinFollowers })

  const devMetrics: Metric[] = []
  if (MANUAL_STATS.blogViews) devMetrics.push({ label: 'Article views', value: MANUAL_STATS.blogViews })
  if (dv) {
    devMetrics.push({ label: 'Articles', value: dv.articles })
    devMetrics.push({ label: 'Reactions', value: dv.reactions })
  }

  return (
    <section id="dashboard" className="section wrap" aria-labelledby="dash-title">
      <div className="section-head">
        <h2 id="dash-title">Dashboard</h2>
        <p className="section-note">Where I build and write, in numbers. GitHub and dev.to update live.</p>
      </div>

      <div className="dash">
        <Panel
          name="GitHub"
          handle={`@${PROFILE.githubUser}`}
          href={PROFILE.github}
          cta="Follow on GitHub"
          live={!!gh}
          metrics={
            gh
              ? [
                  { label: 'Followers', value: gh.followers },
                  { label: 'Following', value: gh.following },
                  { label: 'Public repos', value: gh.repos },
                ]
              : []
          }
          note="Open source projects and experiments."
        />
        <Panel
          name="dev.to"
          handle={`@${PROFILE.devtoUser}`}
          href={PROFILE.devto}
          cta="Follow on dev.to"
          live={!!dv}
          metrics={devMetrics}
        />
        <Panel
          name="X"
          handle={PROFILE.xHandle}
          href={PROFILE.x}
          cta="Follow on X"
          live={false}
          metrics={xMetrics}
          note="Short posts about what I’m building."
        />
        <Panel
          name="LinkedIn"
          handle="Kunal Madoliya"
          href={PROFILE.linkedin}
          cta="Connect on LinkedIn"
          live={false}
          metrics={liMetrics}
          note="Work updates and longer posts."
        />
      </div>

      <div className="activity">
        <div className="activity-head">
          <h3 className="sub-title">What I shipped this year, day by day</h3>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" data-hover>
            github.com/{PROFILE.githubUser}
          </a>
        </div>
        <div className="activity-graph">
          <img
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
