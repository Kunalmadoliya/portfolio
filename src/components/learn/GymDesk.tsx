import { useState } from 'react'
import { formatClassDate, istToday, whenLabel } from '@/lib/attendance'
import { GYM_PARTS } from '@/lib/gym'
import type { GymDay, GymStatus } from '@/lib/gym'
import { markGym, setGymGoal } from '@/lib/learn.functions'
import type { LearnState } from '@/lib/learn.functions'
import { cue } from '@/lib/feedback'
import type { Run } from './AdminDesk'
import { GymCalendar } from './GymCalendar'

type Part = (typeof GYM_PARTS)[number]

const CHOICES: { status: GymStatus; label: string }[] = [
  { status: 'done', label: 'I went' },
  { status: 'rest', label: 'Rest day' },
  { status: 'missed', label: 'Missed' },
]

export function GymDesk({ state, run }: { state: LearnState; run: Run }) {
  const { gym, gymGoal, gymReady, now } = state
  const [date, setDate] = useState(istToday(now))
  const [goal, setGoal] = useState(gymGoal)
  const day = gym.find((d) => d.date === date)

  const save = (status: GymStatus | null, parts: string[]) => {
    cue(status ? 'toggle' : 'toggleOff')
    void run(
      (s) => {
        const rest = s.gym.filter((d) => d.date !== date)
        const next: GymDay[] = status ? [...rest, { date, status, parts }] : rest
        return { ...s, gym: next }
      },
      () => markGym({ data: { date, status, parts: parts as Part[] } }),
    )
  }

  return (
    <section aria-labelledby="gym-desk-title" className="learn-block">
      <div className="learn-block-head">
        <h2 id="gym-desk-title">Gym</h2>
      </div>
      {!gymReady ? (
        <p className="learn-rule">The gym calendar isn’t set up in the database yet. Run npm run db:setup once.</p>
      ) : (
        <div className="gym-desk">
          <GymCalendar days={gym} now={now} selected={date} onSelect={setDate} all />
          <div className="gym-desk-day">
            <p className="desk-title">
              {formatClassDate(date)}, {whenLabel(date, now)}
            </p>
            <div className="desk-marks" role="group" aria-label="Did you go to the gym?">
              {CHOICES.map((c) => (
                <button key={c.status} type="button" className="btn" data-cue="none" aria-pressed={day?.status === c.status} onClick={() => save(day?.status === c.status ? null : c.status, [])}>
                  {c.label}
                </button>
              ))}
            </div>
            {day?.status === 'done' && (
              <div className="desk-marks" role="group" aria-label="What did you train?">
                {GYM_PARTS.map((p) => {
                  const on = day.parts.includes(p)
                  return (
                    <button key={p} type="button" className="tag" data-cue="none" aria-pressed={on} onClick={() => save('done', on ? day.parts.filter((x) => x !== p) : [...day.parts, p])}>
                      {p}
                    </button>
                  )
                })}
              </div>
            )}
            <p className="learn-rule">
              Click a day, then mark it. Click the same button again to clear it. From 28 Dec on, once you’ve started, a day you don’t mark by the next night shows as missed, so mark rest days too.
            </p>
            <form
              className="desk-form"
              onSubmit={(e) => {
                e.preventDefault()
                const text = goal.trim()
                void run(
                  (s) => ({ ...s, gymGoal: text }),
                  () => setGymGoal({ data: { text } }),
                )
              }}
            >
              <label className="desk-link">
                Your gym goal, shown on the site
                <input value={goal} maxLength={160} onChange={(e) => setGoal(e.target.value)} />
              </label>
              <button type="submit" className="btn btn-solid" disabled={goal.trim() === gymGoal}>
                Save goal
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
