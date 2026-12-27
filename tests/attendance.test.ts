import { describe, expect, it } from 'vitest'
import { classState, daysUntil, liveStreak, tally, workState, workStreak } from '@/lib/attendance'
import { journeyStops, nearbyStops, trailLayout } from '@/lib/journey'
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

describe('class work', () => {
  const now = at('2027-02-03T12:00:00+05:30')
  it('gives notes and assignments a week, and never punishes a missing blog', () => {
    expect(workState(row('2027-01-31', 'live'), 'notes', undefined, now)).toBe('open')
    expect(workState(row('2027-01-16', 'live'), 'notes', undefined, now)).toBe('late')
    expect(workState(row('2027-01-16', 'live'), 'blog', undefined, now)).toBe('none')
    expect(workState(row('2027-01-16', 'off'), 'assignment', undefined, now)).toBe('none')
    expect(workState(row('2027-01-16', 'live'), 'notes', { state: 'done' }, now)).toBe('done')
  })
  it('counts work in a row, skipping what wasn’t due', () => {
    expect(workStreak(['done', 'late', 'done', 'none', 'done', 'open', 'upcoming'])).toBe(2)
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
