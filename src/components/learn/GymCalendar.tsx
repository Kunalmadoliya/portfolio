import { useState } from 'react'
import { daysUntil, formatClassDate, istToday } from '@/lib/attendance'
import { GYM_LABEL, gymState, monthDays, monthName, shiftMonth } from '@/lib/gym'
import type { GymDay } from '@/lib/gym'
import { Dot } from './Dot'

const FIRST_MONTH = '2026-12'
const LAST_MONTH = '2027-12'
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function dayText(date: string, days: GymDay[], now: number) {
  const parts = days.find((d) => d.date === date)?.parts ?? []
  return `${GYM_LABEL[gymState(date, days, now)]}${parts.length ? `: ${parts.join(', ').toLowerCase()}` : ''}`
}

export function GymCalendar({ days, now, selected, onSelect, all = false }: { days: GymDay[]; now: number; selected: string; onSelect: (date: string) => void; all?: boolean }) {
  const today = istToday(now)
  const thisMonth = today.slice(0, 7)
  const [month, setMonth] = useState(thisMonth)
  const last = thisMonth > LAST_MONTH ? thisMonth : LAST_MONTH
  const { blanks, days: dates } = monthDays(month)

  return (
    <div className="gymcal">
      <div className="gymcal-head">
        <p className="gymcal-month" aria-live="polite">
          {monthName(month)}
        </p>
        <button type="button" className="gymcal-nav" aria-label="Previous month" disabled={month <= FIRST_MONTH} onClick={() => setMonth(shiftMonth(month, -1))}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14.5 6 8.5 12l6 6" />
          </svg>
        </button>
        <button type="button" className="gymcal-nav" aria-label="Next month" disabled={month >= last} onClick={() => setMonth(shiftMonth(month, 1))}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9.5 6 6 6-6 6" />
          </svg>
        </button>
      </div>
      <div className="gymcal-week" aria-hidden="true">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <ol className="gymcal-days">
        {dates.map((date, i) => {
          const state = gymState(date, days, now)
          const label = `${formatClassDate(date)}: ${dayText(date, days, now)}`
          const inside = (
            <>
              <span className="gymcal-n" aria-hidden="true">
                {i + 1}
              </span>
              {state === 'none' || state === 'upcoming' ? <i className="dot-blank" aria-hidden="true" /> : <Dot look={state === 'rest' ? 'none' : state} />}
              <span className="sr-only">{label}</span>
            </>
          )
          const open = all ? daysUntil(date, now) <= 0 : state !== 'none' && state !== 'upcoming'
          return (
            <li key={date} style={i === 0 ? { gridColumnStart: blanks + 1 } : undefined} data-today={date === today || undefined}>
              {open ? (
                <button type="button" className="gymcal-day" title={label} aria-pressed={selected === date} onClick={() => onSelect(date)} data-hover>
                  {inside}
                </button>
              ) : (
                <span className="gymcal-day">{inside}</span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
