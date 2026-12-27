import { Link } from '@tanstack/react-router'
import { StreakNumbers } from '@/components/learn/Streaks'
import { Subjects } from '@/components/learn/Subjects'
import { Trail } from '@/components/learn/Trail'
import { useLearn } from '@/components/learn/useLearn'
import { CERTIFICATES, UPCOMING_CERTIFICATES } from '@/content'
import { daysUntil, whenLabel } from '@/lib/attendance'
import { journeyStops, plannedClasses } from '@/lib/journey'
import type { LearnState } from '@/lib/learn.functions'

const SHOWN = 10

export function Learning({ initial }: { initial: LearnState }) {
  const { ok, classes, work, done, now } = useLearn(initial, false)
  const known = ok && classes.length > 0
  const road = known ? classes : plannedClasses()
  const { stops, here } = journeyStops(road, now)
  const from = Math.max(0, Math.min(here - 4, stops.length - SHOWN))
  const next = road.find((c) => c.status !== 'off' && daysUntil(c.date, now) > 0)
  const total = CERTIFICATES.length + UPCOMING_CERTIFICATES.length

  return (
    <section id="learning" className="section wrap" aria-labelledby="learning-title">
      <div className="section-head">
        <h2 id="learning-title">My 2027 journey</h2>
        <p className="section-note">
          Every step is a class.
          {next && ` Next is ${next.title}, ${whenLabel(next.date, now)}.`}
        </p>
      </div>

      <Trail stops={stops.slice(from, from + SHOWN)} here={here - from} now={now} known={known} />
      {known && <StreakNumbers classes={classes} work={work} now={now} />}
      <Link to="/journey" className="btn btn-solid more-btn" data-hover>
        See the whole road
      </Link>

      <h3 className="sub-title">What I’m learning</h3>
      <Subjects done={new Set(done)} />

      <h3 className="sub-title">
        {total} certificates: {CERTIFICATES.length} earned, {UPCOMING_CERTIFICATES.length} to go
      </h3>
      <ul className="four-certs">
        {CERTIFICATES.map((c) => (
          <li key={c.verify}>
            <a href={c.verify} target="_blank" rel="noopener noreferrer" data-hover>
              <img src={c.image} alt="" loading="lazy" decoding="async" width={1000} height={708} />
              <span className="four-name">{c.name}</span>
              <span className="four-note">
                {c.issuer}, {c.year}. <b>Verify</b>
              </span>
            </a>
          </li>
        ))}
        {UPCOMING_CERTIFICATES.map((c) => (
          <li key={c.href}>
            <a href={c.href} target="_blank" rel="noopener noreferrer" data-hover>
              <span className="four-mystery" aria-hidden="true">
                ?
              </span>
              <span className="four-name">{c.name}</span>
              <span className="four-note">
                {c.issuer}, {c.starts}. Not earned yet.
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
