import { Link } from '@tanstack/react-router'
import {
  STATE_LABEL,
  WORK_KINDS,
  WORK_NAME,
  classState,
  formatClassDate,
  whenLabel,
  workLabel,
  workState,
} from '@/lib/attendance'
import type { WorkRow } from '@/lib/attendance'
import type { Stop } from '@/lib/journey'

export function StopDetail({
  stop,
  work,
  now,
  known,
}: {
  stop: Stop
  work: WorkRow[]
  now: number
  known: boolean
}) {
  if (stop.kind === 'class') {
    const state = classState(stop.row, now)
    return (
      <div className="stop-detail" aria-live="polite">
        <div className="stop-detail-main">
          <p className="stop-detail-name">{stop.row.title}</p>
          <p className="stop-detail-note">
            {formatClassDate(stop.row.date)}, {whenLabel(stop.row.date, now)}
          </p>
        </div>
        {known && (
          <dl className="stop-facts">
            <div className={`fact fact-${state}`}>
              <dt>Class</dt>
              <dd>{STATE_LABEL[state]}</dd>
            </div>
            {state !== 'upcoming' &&
              state !== 'off' &&
              WORK_KINDS.map((kind) => {
                const item = work.find(
                  (w) => w.classId === stop.id && w.kind === kind,
                )
                const s = workState(stop.row, kind, item, now)
                return (
                  <div key={kind} className={`fact fact-${s}`}>
                    <dt>{WORK_NAME[kind]}</dt>
                    <dd>
                      {item?.url ? (
                        <a href={item.url} data-hover>
                          {workLabel(kind, s)}
                          <span className="sr-only">, open it</span>
                        </a>
                      ) : (
                        workLabel(kind, s)
                      )}
                    </dd>
                  </div>
                )
              })}
          </dl>
        )}
      </div>
    )
  }
  return (
    <div className="stop-detail" aria-live="polite">
      <div className="stop-detail-main">
        <p className="stop-detail-name">{stop.name}</p>
        <p className="stop-detail-note">
          {stop.kind === 'start'
            ? `${formatClassDate(stop.date)}. My second cohort joins the road here.`
            : stop.note}
        </p>
      </div>
      {stop.kind === 'start' ? (
        <Link
          to="/learn/$track"
          params={{ track: 'system-design' }}
          className="btn"
          data-hover
        >
          See the roadmap
        </Link>
      ) : (
        <a
          href={stop.href}
          target="_blank"
          rel="noopener noreferrer"
          className="btn"
          data-hover
        >
          {stop.kind === 'earned' ? 'Verify certificate' : 'See the cohort'}
        </a>
      )}
    </div>
  )
}
