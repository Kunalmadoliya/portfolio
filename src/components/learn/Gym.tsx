import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { formatClassDate, istToday, whenLabel } from '@/lib/attendance'
import { gymStats } from '@/lib/gym'
import type { GymDay } from '@/lib/gym'
import { GymCalendar, GymWeek, dayText } from './GymCalendar'
import { MiniGym } from './MiniGym'

function barLine(week: number) {
  if (week === 0) return 'The bar is empty this week. Every gym day adds a plate to each side.'
  return `${week} gym ${week === 1 ? 'day' : 'days'} this week, so ${week} ${week === 1 ? 'plate' : 'plates'} on each side. The bar empties every Monday.`
}

export function Gym({ days, goal, now, brief = false }: { days: GymDay[]; goal: string; now: number; brief?: boolean }) {
  const today = istToday(now)
  const [picked, setPicked] = useState(today)
  const { streak, week, month, total } = gymStats(days, now)
  return (
    <div className={brief ? 'gym gym-brief' : 'gym'}>
      <figure className="gym-scene">
        <MiniGym plates={week} />
        <figcaption>{barLine(week)}</figcaption>
      </figure>
      <div className="gym-side">
        {goal && (
          <p className="gym-goal">
            <b>My goal:</b> {goal}
          </p>
        )}
        {brief && <GymWeek days={days} now={now} selected={picked} onSelect={setPicked} />}
        <GymCalendar days={days} now={now} selected={picked} onSelect={setPicked} />
        <p className="gym-day" aria-live="polite">
          {days.length === 0 ? (
            'My first gym day will show up here.'
          ) : (
            <>
              <b>
                {formatClassDate(picked)}, {whenLabel(picked, now)}
              </b>{' '}
              {dayText(picked, days, now)}
            </>
          )}
        </p>
        <dl className="gym-stats">
          <div>
            <dt>In a row</dt>
            <dd>{streak}</dd>
          </div>
          <div>
            <dt>This month</dt>
            <dd>{month}</dd>
          </div>
          <div>
            <dt>All gym days</dt>
            <dd>{total}</dd>
          </div>
        </dl>
        {brief && (
          <Link to="/journey" hash="gym-title" className="btn gym-more">
            See the full calendar
          </Link>
        )}
      </div>
    </div>
  )
}
