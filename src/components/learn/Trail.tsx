import type { CSSProperties } from 'react'
import { PROFILE } from '@/content'
import { MysteryCertificate } from './MysteryCertificate'
import { STATE_LABEL, classState, formatClassDate } from '@/lib/attendance'
import { trailLayout } from '@/lib/journey'
import type { Stop } from '@/lib/journey'
import { cue } from '@/lib/feedback'

const percent = (n: number, of: number) => `${((n / of) * 100).toFixed(3)}%`

function look(stop: Stop, now: number, known: boolean) {
  if (stop.kind === 'earned')
    return {
      state: 'earned',
      face: null,
      label: `${stop.name}: certificate earned`,
    }
  if (stop.kind === 'goal')
    return {
      state: 'goal',
      face: null,
      label: `${stop.name}: certificate not earned yet`,
    }
  const state = classState(stop.row, now)
  const number =
    /(\d+)\s*$/.exec(stop.row.title)?.[1] ?? stop.row.title.charAt(0)
  if (!known)
    return {
      state: 'upcoming',
      face: number,
      label: `${stop.row.title}, ${formatClassDate(stop.row.date)}`,
    }
  return {
    state,
    face: number,
    label: `${stop.row.title}, ${formatClassDate(stop.row.date)}: ${STATE_LABEL[state]}`,
  }
}

function Face({
  stop,
  state,
  face,
}: {
  stop: Stop
  state: string
  face: string | null
}) {
  if (stop.kind === 'earned')
    return (
      <img
        src={stop.tiny}
        alt=""
        width={240}
        height={170}
        loading="lazy"
        decoding="async"
      />
    )
  if (stop.kind === 'goal') return <MysteryCertificate />
  if (state === 'live' || state === 'missed') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d={state === 'live' ? 'M6 12.5 10.5 17 18 8' : 'M7 7 17 17M17 7 7 17'}
        />
      </svg>
    )
  }
  return <span aria-hidden="true">{face}</span>
}

export function Trail({
  stops,
  here,
  now,
  known = true,
  selected,
  onSelect,
  short = false,
}: {
  stops: Stop[]
  here: number
  now: number
  known?: boolean
  selected?: string
  onSelect?: (id: string) => void
  short?: boolean
}) {
  const wide = trailLayout(stops.length, 10, 1)
  const slim = trailLayout(stops.length, 5, 1.3)

  const rows = Math.ceil(stops.length / 5)
  const from = Math.max(0, Math.min(Math.floor(here / 5) - 1, rows - 3))

  return (
    <div
      className={short ? 'trail-window is-short' : 'trail-window'}
      style={{ '--trail-from': from } as CSSProperties}
    >
      <div
        className="trail"
        style={
          {
            '--trail-w': `${wide.width} / ${wide.height}`,
            '--trail-s': `${slim.width} / ${slim.height}`,
          } as CSSProperties
        }
      >
        {[wide, slim].map((l, i) => (
          <svg
            key={i}
            className={`trail-road ${i ? 'trail-slim' : 'trail-wide'}`}
            viewBox={`0 0 ${l.width} ${l.height}`}
            aria-hidden="true"
          >
            <path className="road-bed" d={l.path(stops.length - 1)} />
            <path className="road-dash" d={l.path(stops.length - 1)} />
            {here > 0 && (
              <path className="road-done" d={l.path(here)} pathLength={1} />
            )}
          </svg>
        ))}
        <ol className="trail-steps">
          {stops.map((stop, i) => {
            const { state, face, label } = look(stop, now, known)
            const a = wide.points[i]
            const b = slim.points[i]
            const inside = (
              <>
                <Face stop={stop} state={state} face={face} />
                <span className="sr-only">
                  {label}
                  {i === here && '. I’m here now'}
                </span>
              </>
            )
            return (
              <li
                key={stop.id}
                className={
                  i < from * 5 || i >= (from + 3) * 5 ? 'trail-far' : undefined
                }
                style={
                  {
                    '--xw': percent(a.x, wide.width),
                    '--yw': percent(a.y, wide.height),
                    '--xs': percent(b.x, slim.width),
                    '--ys': percent(b.y, slim.height),
                  } as CSSProperties
                }
              >
                {onSelect ? (
                  <button
                    type="button"
                    className={`step step-${state}`}
                    aria-pressed={selected === stop.id}
                    title={label}
                    data-cue="none"
                    data-hover
                    onClick={() => {
                      cue('press')
                      onSelect(stop.id)
                    }}
                  >
                    {inside}
                  </button>
                ) : (
                  <span className={`step step-${state}`} title={label}>
                    {inside}
                  </span>
                )}
                {i === here && (
                  <img
                    className="trail-me"
                    src={PROFILE.avatarSmall}
                    alt=""
                    width={96}
                    height={96}
                  />
                )}
                {stop.kind === 'class' && stop.month && (
                  <span className="trail-month" aria-hidden="true">
                    {stop.month}
                  </span>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
