export type Mark = 'live' | 'recording' | 'missed' | 'off'
export type ClassState = Mark | 'pending' | 'upcoming'

export type ClassRow = {
  id: string
  track: string
  date: string
  title: string
  status: Mark | null
}

export type WorkKind = 'notes' | 'blog' | 'assignment'
export type WorkItem = { id: string; kind: WorkKind; title: string; url: string | null; date: string; classId: string | null; auto?: boolean }

export const WORK_KINDS: WorkKind[] = ['notes', 'blog', 'assignment']
export const WORK_NAME: Record<WorkKind, string> = { notes: 'Notes', blog: 'Blog', assignment: 'Assignment' }

export const MARKS: Mark[] = ['live', 'recording', 'missed', 'off']

export const STATE_LABEL: Record<ClassState, string> = {
  live: 'Attended live',
  recording: 'Watched the recording',
  missed: 'Missed',
  off: 'No class',
  pending: 'Not marked yet',
  upcoming: 'Coming up',
}

const DAY = 86_400_000
const IST = 5.5 * 3_600_000

export function istToday(now: number) {
  return new Date(now + IST).toISOString().slice(0, 10)
}

export function daysUntil(date: string, now: number) {
  return Math.round((Date.parse(date) - Date.parse(istToday(now))) / DAY)
}

export function classState(row: Pick<ClassRow, 'date' | 'status'>, now: number): ClassState {
  if (row.status) return row.status
  const days = daysUntil(row.date, now)
  if (days > 0) return 'upcoming'
  return days >= -1 ? 'pending' : 'missed'
}

export function tally(rows: Pick<ClassRow, 'date' | 'status'>[], now: number) {
  const n: Record<ClassState, number> = { live: 0, recording: 0, missed: 0, off: 0, pending: 0, upcoming: 0 }
  for (const r of rows) n[classState(r, now)]++
  return n
}

export function liveStreak(rows: Pick<ClassRow, 'date' | 'status'>[], now: number) {
  let current = 0
  let best = 0
  for (const r of [...rows].sort((a, b) => a.date.localeCompare(b.date))) {
    const state = classState(r, now)
    if (state === 'live') best = Math.max(best, ++current)
    else if (state === 'missed' || state === 'recording') current = 0
  }
  return { current, best }
}

export function formatClassDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function whenLabel(date: string, now: number) {
  const d = daysUntil(date, now)
  if (d === 0) return 'today'
  if (d === 1) return 'tomorrow'
  if (d === -1) return 'yesterday'
  return d > 0 ? `in ${d} days` : `${-d} days ago`
}
