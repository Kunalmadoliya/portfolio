import { STATE_LABEL, classState, formatClassDate, liveStreak } from '@/lib/attendance'
import type { ClassRow, WorkItem, WorkKind } from '@/lib/attendance'
import { gymStats } from '@/lib/gym'
import type { GymDay } from '@/lib/gym'
import { Dot } from './Dot'

const SHOWN = 14

const shortName = (title: string) => /(\d+)\s*$/.exec(title)?.[1] ?? title.charAt(0)

export function Streaks({ classes, now }: { classes: ClassRow[]; now: number }) {
  const rows = classes.filter((c) => c.status !== 'off')
  const past = rows.filter((c) => classState(c, now) !== 'upcoming').length
  const from = Math.max(0, Math.min(past - SHOWN + 4, rows.length - SHOWN))
  const shown = rows.slice(from, from + SHOWN)
  return (
    <div className="streak-row">
      <p className="streak-count">
        <strong>{liveStreak(rows, now).current}</strong>
        <span>
          <b>Live classes</b> in a row
        </span>
      </p>
      <ul className="dots">
        {shown.map((c) => {
          const state = classState(c, now)
          const text = `${c.title}, ${formatClassDate(c.date)}: ${STATE_LABEL[state]}`
          return (
            <li key={c.id} title={text}>
              <Dot look={state} />
              <span className="sr-only">{text}</span>
              <span className="dot-name" aria-hidden="true">
                {shortName(c.title)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export function StreakNumbers({ classes, work, gym, now }: { classes: ClassRow[]; work: WorkItem[]; gym: GymDay[]; now: number }) {
  const count = (...kinds: WorkKind[]) => work.filter((w) => kinds.includes(w.kind)).length
  const list = [
    { name: 'Live classes', unit: 'in a row', n: liveStreak(classes, now).current },
    { name: 'Gym days', unit: 'in a row', n: gymStats(gym, now).streak },
    { name: 'Blogs', unit: 'written here', n: count('blog') },
    { name: 'Notes, assignments', unit: 'finished', n: count('notes', 'assignment') },
  ]
  return (
    <ul className="streak-numbers">
      {list.map((l) => (
        <li key={l.name}>
          <strong>{l.n}</strong>
          <span>
            <b>{l.name}</b> {l.unit}
          </span>
        </li>
      ))}
    </ul>
  )
}
