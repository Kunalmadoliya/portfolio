import { describe, expect, it } from 'vitest'
import { classState, daysUntil, liveStreak, tally } from '@/lib/attendance'
import { journeyStops, nearbyStops, trailLayout } from '@/lib/journey'
import { gymState, gymStats, monthDays, shiftMonth } from '@/lib/gym'
import type { GymDay } from '@/lib/gym'
import { TOPIC_IDS, TRACKS, cohortClasses, topicCount } from '@/learn'

const at = (iso: string) => Date.parse(iso)
const row = (date: string, status: 'live' | 'off' | null = null) => ({ date, status })

describe('classState', () => {
  it('is coming up until the class day starts in India', () => {
    expect(classState(row('2027-01-16'), at('2027-01-15T23:59:00+05:30'))).toBe('upcoming')
    expect(classState(row('2027-01-16'), at('2027-01-16T00:01:00+05:30'))).toBe('pending')
  })
  it('turns into missed once the next day is over', () => {
    expect(classState(row('2027-01-16'), at('2027-01-17T23:59:00+05:30'))).toBe('pending')
    expect(classState(row('2027-01-16'), at('2027-01-18T00:01:00+05:30'))).toBe('missed')
  })
  it('keeps what was marked', () => {
    expect(classState(row('2027-01-16', 'live'), at('2027-06-01T00:00:00Z'))).toBe('live')
    expect(classState(row('2027-01-16', 'off'), at('2027-06-01T00:00:00Z'))).toBe('off')
  })
  it('counts every class once', () => {
    const n = tally([row('2027-01-16', 'live'), row('2027-01-17'), row('2027-01-23')], at('2027-01-20T12:00:00+05:30'))
    expect(n).toMatchObject({ live: 1, missed: 1, upcoming: 1, pending: 0 })
  })
})

describe('liveStreak', () => {
  const now = at('2027-02-03T12:00:00+05:30')
  it('skips days without a class and stops at a missed one', () => {
    const rows = [row('2027-01-16', 'live'), row('2027-01-17', 'live'), row('2027-01-23', 'off'), row('2027-01-24', 'live'), row('2027-01-30'), row('2027-01-31', 'live'), row('2027-02-03'), row('2027-02-06')]
    expect(liveStreak(rows, now)).toEqual({ current: 1, best: 3 })
  })
  it('is zero before anything is marked', () => {
    expect(liveStreak([row('2027-02-06')], now)).toEqual({ current: 0, best: 0 })
  })
})

describe('roadmap', () => {
  it('has the orientation and only weekend classes after it', () => {
    const list = cohortClasses()
    expect(list[0]).toMatchObject({ date: '2026-12-27', title: 'Orientation' })
    expect(list[1]).toMatchObject({ date: '2027-01-16', title: 'Class 1' })
    expect(list.at(-1)!.date).toBe('2027-07-11')
    expect(new Set(list.map((c) => c.id)).size).toBe(53)
    expect(list.slice(1).every((c) => [0, 6].includes(new Date(c.date).getUTCDay()))).toBe(true)
    expect(daysUntil('2027-01-16', at('2026-12-27T21:00:00+05:30'))).toBe(20)
  })
  it('gives every topic its own id', () => {
    expect(TOPIC_IDS.size).toBe(TRACKS.reduce((n, t) => n + topicCount(t), 0))
  })
})

describe('gym', () => {
  const now = at('2027-01-13T22:00:00+05:30')
  const day = (date: string, status: GymDay['status'] = 'done'): GymDay => ({ date, status, parts: [] })
  it('does not count anything before the first marked day', () => {
    expect(gymState('2027-01-13', [], now)).toBe('none')
    expect(gymState('2027-01-01', [day('2027-01-10')], now)).toBe('none')
    expect(gymStats([], now)).toEqual({ streak: 0, week: 0, month: 0, total: 0 })
  })
  it('never fills in misses for days before the tracker existed', () => {
    const night = at('2026-12-28T21:00:00+05:30')
    const days = [day('2026-12-19', 'missed')]
    expect(gymState('2026-12-19', days, night)).toBe('missed')
    for (const d of ['2026-12-18', '2026-12-20', '2026-12-26', '2026-12-27', '2026-12-28']) expect(gymState(d, days, night)).toBe('none')
    expect(gymStats([day('2026-12-20'), day('2026-12-24'), day('2026-12-28')], night).streak).toBe(1)
  })
  it('gives one extra day to mark, then shows a miss', () => {
    const days = [day('2027-01-10')]
    expect(gymState('2027-01-11', days, now)).toBe('missed')
    expect(gymState('2027-01-12', days, now)).toBe('pending')
    expect(gymState('2027-01-14', days, now)).toBe('upcoming')
  })
  it('keeps the streak on rest days and breaks it on missed ones', () => {
    const days = [day('2027-01-07'), day('2027-01-09'), day('2027-01-10', 'rest'), day('2027-01-11'), day('2027-01-12')]
    expect(gymStats(days, now)).toEqual({ streak: 3, week: 2, month: 4, total: 4 })
  })
  it('starts the week on Monday, also on Sundays and in a new year', () => {
    expect(gymStats([day('2026-12-28'), day('2027-01-03')], at('2027-01-03T10:00:00+05:30'))).toMatchObject({ week: 2, month: 1 })
  })
  it('lays out months from Monday', () => {
    expect(monthDays('2027-02')).toMatchObject({ blanks: 0 })
    expect(monthDays('2027-02').days).toHaveLength(28)
    expect(monthDays('2026-12').blanks).toBe(1)
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2027-01', -1)).toBe('2026-12')
  })
})

describe('journey', () => {
  const rows = cohortClasses().map((c) => ({ ...c, status: null }))
  it('stands on the last class that has come', () => {
    const { stops, here } = journeyStops(rows, at('2026-12-27T21:00:00+05:30'))
    expect(stops[here].id).toBe('sde-2026-12-27')
    expect(stops.filter((s) => s.kind === 'goal')).toHaveLength(2)
    expect(new Set(stops.map((s) => s.id)).size).toBe(stops.length)
  })
  it('always ends the short road with the certificates to earn', () => {
    for (const day of ['2026-12-27', '2027-04-10', '2027-12-01']) {
      const all = journeyStops(rows, at(`${day}T21:00:00+05:30`))
      const near = nearbyStops(all.stops, all.here, 10)
      expect(near.stops).toHaveLength(10)
      expect(near.stops[near.here].id).toBe(all.stops[all.here].id)
      expect(near.stops.slice(-2).every((s) => s.kind === 'goal')).toBe(true)
    }
  })
  it('turns back at the end of every row', () => {
    const { points } = trailLayout(12, 5, 1)
    expect(points[4].x).toBe(points[5].x)
    expect(points[9].x).toBe(points[10].x)
    expect(points[5].y - points[4].y).toBe(1)
  })
})
