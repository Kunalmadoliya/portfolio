import { daysUntil, istToday } from './attendance'

export type GymStatus = 'done' | 'rest' | 'missed'
export type GymDay = { date: string; status: GymStatus; parts: string[] }
export type GymState = GymStatus | 'pending' | 'upcoming' | 'none'

export const GYM_STATUSES: GymStatus[] = ['done', 'rest', 'missed']
export const GYM_PARTS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core', 'Cardio'] as const
export const GYM_LABEL: Record<GymState, string> = {
  done: 'Went to the gym',
  rest: 'Rest day',
  missed: 'Missed',
  pending: 'Not marked yet',
  upcoming: 'Coming up',
  none: 'Not marked',
}

export const GYM_SINCE = '2026-12-28'

const DAY = 86_400_000

export function addDays(date: string, n: number) {
  return new Date(Date.parse(date) + n * DAY).toISOString().slice(0, 10)
}

export function weekStart(date: string) {
  return addDays(date, -((new Date(date).getUTCDay() + 6) % 7))
}

export function gymStart(days: GymDay[]) {
  return days.reduce<string | null>((first, d) => (d.date >= GYM_SINCE && (!first || d.date < first) ? d.date : first), null)
}

export function gymState(date: string, days: GymDay[], now: number): GymState {
  const mark = days.find((d) => d.date === date)
  if (mark) return mark.status
  const left = daysUntil(date, now)
  if (left > 0) return 'upcoming'
  const start = gymStart(days)
  if (!start || date < start) return 'none'
  return left >= -1 ? 'pending' : 'missed'
}

export function gymStats(days: GymDay[], now: number) {
  const today = istToday(now)
  const monday = weekStart(today)
  const count = (from: string) => days.filter((d) => d.status === 'done' && d.date >= from && d.date <= today).length
  let streak = 0
  const first = days.reduce((a, d) => (d.date < a ? d.date : a), addDays(today, 1))
  for (let d = first; d <= today; d = addDays(d, 1)) {
    const state = gymState(d, days, now)
    if (state === 'done') streak++
    else if (state === 'missed' || state === 'none') streak = 0
  }
  return { streak, week: count(monday), month: count(`${today.slice(0, 7)}-01`), total: count('0000-01-01') }
}

export function monthDays(month: string) {
  const first = `${month}-01`
  const blanks = (new Date(first).getUTCDay() + 6) % 7
  const days: string[] = []
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) days.push(d)
  return { blanks, days }
}

export function shiftMonth(month: string, by: number) {
  const [y, m] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7)
}

export function monthName(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}
