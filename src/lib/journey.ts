import { CERTIFICATES, UPCOMING_CERTIFICATES } from '@/content'
import { daysUntil } from '@/lib/attendance'
import type { ClassRow } from '@/lib/attendance'
import { cohortClasses } from '@/learn'

export type Stop =
  | { kind: 'earned'; id: string; name: string; note: string; href: string; image: string }
  | { kind: 'class'; id: string; row: ClassRow; month: string | null }
  | { kind: 'start'; id: string; name: string; date: string; month: null }
  | { kind: 'goal'; id: string; name: string; note: string; href: string }

const SYSTEM_DESIGN_START = '2027-02-01'

const monthOf = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' })

export function plannedClasses(): ClassRow[] {
  return cohortClasses().map((c) => ({ ...c, status: null }))
}

export function journeyStops(classes: ClassRow[], now: number) {
  const stops: Stop[] = CERTIFICATES.map((c) => ({ kind: 'earned', id: c.verify, name: c.name, note: `${c.issuer}, ${c.year}. ${c.note}`, href: c.verify, image: c.image }))
  let here = stops.length - 1
  let month = ''
  let started = false
  for (const row of classes) {
    if (!started && row.date >= SYSTEM_DESIGN_START) {
      started = true
      stops.push({ kind: 'start', id: 'system-design', name: 'System design starts', date: SYSTEM_DESIGN_START, month: null })
      if (daysUntil(SYSTEM_DESIGN_START, now) <= 0) here = stops.length - 1
    }
    const label = monthOf(row.date)
    stops.push({ kind: 'class', id: row.id, row, month: label === month ? null : label })
    month = label
    if (daysUntil(row.date, now) <= 0) here = stops.length - 1
  }
  for (const c of UPCOMING_CERTIFICATES) {
    stops.push({ kind: 'goal', id: c.href, name: c.name, note: `${c.issuer}, ${c.starts}. Not earned yet. The certificate goes here when I finish.`, href: c.href })
  }
  return { stops, here }
}

export type Point = { x: number; y: number }

export function trailLayout(count: number, cols: number, rowHeight: number) {
  const width = cols + 0.5
  const rows = Math.ceil(count / cols)
  const height = rows * rowHeight + 0.2
  const points: Point[] = Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / cols)
    const col = i % cols
    return { x: 0.75 + (row % 2 ? cols - 1 - col : col), y: 0.1 + (row + 0.5) * rowHeight }
  })
  const path = (last: number) =>
    points.slice(0, last + 1).reduce((d, p, i) => {
      if (i === 0) return `M${p.x} ${p.y}`
      const prev = points[i - 1]
      if (prev.y === p.y) return `${d}H${p.x}`
      return `${d}A0.5 ${rowHeight / 2} 0 0 ${p.x > width / 2 ? 1 : 0} ${p.x} ${p.y}`
    }, '')
  return { width, height, points, path }
}
