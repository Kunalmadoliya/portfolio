import { Link } from '@tanstack/react-router'
import { Gym } from '@/components/learn/Gym'
import { StreakNumbers } from '@/components/learn/Streaks'
import { Subjects } from '@/components/learn/Subjects'
import { MysteryCertificate } from '@/components/learn/MysteryCertificate'
import { Trail } from '@/components/learn/Trail'
import { useLearn } from '@/components/learn/useLearn'
import { CERTIFICATES, UPCOMING_CERTIFICATES } from '@/content'
import { daysUntil, whenLabel } from '@/lib/attendance'
import { journeyStops, nearbyStops, plannedClasses } from '@/lib/journey'
import type { LearnState } from '@/lib/learn.functions'

const SHOWN = 10

export function Learning({ initial }: { initial: LearnState }) {
  const { ok, classes, work, done, gym, gymReady, gymGoal, now } = useLearn(initial, false)
  const known = ok && classes.length > 0
  const road = known ? classes : plannedClasses()
  const all = journeyStops(road, now)
  const { stops, here } = nearbyStops(all.stops, all.here, SHOWN)
  const next = road.find((c) => c.status !== 'off' && daysUntil(c.date, now) > 0)

  return (
    <section id="learning" className="section wrap" aria-labelledby="learning-title">
      <div className="section-head">
        <h2 id="learning-title">My 2027 journey</h2>
        <p className="section-note">
          One step at a time.
          {next && ` Next: ${next.title}, ${whenLabel(next.date, now)}.`}
        </p>
      </div>

      <Trail stops={stops} here={here} now={now} known={known} />
      {known && <StreakNumbers classes={classes} work={work} gym={gym} now={now} />}
      <Link to="/journey" className="btn btn-solid more-btn" data-hover>
        See my full journey
      </Link>

      {gymReady && (
        <>
          <h3 className="sub-title">Getting fit too</h3>
          <Gym days={gym} goal={gymGoal} now={now} brief />
        </>
      )}

      <h3 className="sub-title">What I’m learning</h3>
      <Subjects done={new Set(done)} />

      <h3 className="sub-title">
        Certificates: {CERTIFICATES.length} earned, {UPCOMING_CERTIFICATES.length} to go
      </h3>
      <ul className="four-certs">
        {CERTIFICATES.map((c) => (
          <li key={c.verify}>
            <a href={c.verify} target="_blank" rel="noopener noreferrer" data-hover>
              <img src={c.thumb} alt="" loading="lazy" decoding="async" width={600} height={425} />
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
              <span className="four-mystery">
                <MysteryCertificate name={c.short} />
              </span>
              <span className="four-name">{c.name}</span>
              <span className="four-note">
                {c.issuer}, {c.starts}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
