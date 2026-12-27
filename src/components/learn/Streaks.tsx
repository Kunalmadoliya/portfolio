import { STATE_LABEL, WORK_KINDS, WORK_NAME, classState, formatClassDate, liveStreak, workLabel, workState, workStreak } from '@/lib/attendance'
import type { ClassRow, WorkRow } from '@/lib/attendance'

const SHOWN = 14

type Dot = { id: string; look: string; text: string; url: string | null }
type Line = { key: string; name: string; count: number; unit: string; dots: Dot[] }

const shortName = (title: string) => /(\d+)\s*$/.exec(title)?.[1] ?? title.charAt(0)

function lines(classes: ClassRow[], work: WorkRow[], now: number) {
  const rows = classes.filter((c) => c.status !== 'off')
  const past = rows.filter((c) => classState(c, now) !== 'upcoming').length
  const from = Math.max(0, Math.min(past - SHOWN + 4, rows.length - SHOWN))
  const shown = rows.slice(from, from + SHOWN)
  const find = (id: string, kind: WorkRow['kind']) => work.find((w) => w.classId === id && w.kind === kind)

  const list: Line[] = [
    {
      key: 'live',
      name: 'Live classes',
      count: liveStreak(rows, now).current,
      unit: 'in a row',
      dots: shown.map((c) => {
        const s = classState(c, now)
        return { id: c.id, look: s, text: `${c.title}, ${formatClassDate(c.date)}: ${STATE_LABEL[s]}`, url: null }
      }),
    },
    ...WORK_KINDS.map((kind) => ({
      key: kind,
      name: kind === 'blog' ? 'Blogs' : kind === 'assignment' ? 'Assignments' : 'Notes',
      count: workStreak(rows.map((c) => workState(c, kind, find(c.id, kind), now))),
      unit: kind === 'blog' ? 'written' : 'in a row',
      dots: shown.map((c) => {
        const item = find(c.id, kind)
        const s = workState(c, kind, item, now)
        return { id: c.id, look: s, text: `${WORK_NAME[kind]} for ${c.title}: ${workLabel(kind, s)}`, url: item?.url ?? null }
      }),
    })),
  ]
  return { list, shown }
}

const MARK: Record<string, string> = { live: 'M6 12.5 10.5 17 18 8', done: 'M6 12.5 10.5 17 18 8', missed: 'M7 7 17 17M17 7 7 17', late: 'M7 7 17 17M17 7 7 17', pending: 'M12 6.5v6l4 2.2', open: 'M12 6.5v6l4 2.2' }

export function Streaks({ classes, work, now }: { classes: ClassRow[]; work: WorkRow[]; now: number }) {
  const { list, shown } = lines(classes, work, now)
  return (
    <div className="streaks">
      <ul className="streak-rows">
        {list.map((l) => (
          <li key={l.key} className="streak-row">
            <p className="streak-count">
              <strong>{l.count}</strong>
              <span>
                <b>{l.name}</b> {l.unit}
              </span>
            </p>
            <ul className="dots">
              {l.dots.map((d) => {
                const inner = (
                  <>
                    <i className={`dot dot-${d.look}`} aria-hidden="true">
                      {d.look in MARK && (
                        <svg viewBox="0 0 24 24">
                          <path d={MARK[d.look]} />
                        </svg>
                      )}
                    </i>
                    <span className="sr-only">{d.text}</span>
                  </>
                )
                return (
                  <li key={d.id} title={d.text}>
                    {d.url ? (
                      <a href={d.url} data-hover>
                        {inner}
                      </a>
                    ) : (
                      inner
                    )}
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ul>
      <div className="dots dots-names" aria-hidden="true">
        {shown.map((c) => (
          <span key={c.id}>{shortName(c.title)}</span>
        ))}
      </div>
    </div>
  )
}

export function StreakNumbers({ classes, work, now }: { classes: ClassRow[]; work: WorkRow[]; now: number }) {
  return (
    <ul className="streak-numbers">
      {lines(classes, work, now).list.map((l) => (
        <li key={l.key}>
          <strong>{l.count}</strong>
          <span>
            <b>{l.name}</b> {l.unit}
          </span>
        </li>
      ))}
    </ul>
  )
}
