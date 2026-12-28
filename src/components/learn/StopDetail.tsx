import { STATE_LABEL, WORK_NAME, classState, formatClassDate, whenLabel } from '@/lib/attendance'
import type { WorkItem } from '@/lib/attendance'
import type { Stop } from '@/lib/journey'

export function StopDetail({
  stop,
  work,
  now,
  known,
}: {
  stop: Stop
  work: WorkItem[]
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
            {work
              .filter((w) => w.classId === stop.id)
              .map((w) => (
                <div key={w.id} className="fact">
                  <dt>{WORK_NAME[w.kind]}</dt>
                  <dd>
                    {w.url ? (
                      <a href={w.url} data-hover>
                        {w.title}
                      </a>
                    ) : (
                      w.title
                    )}
                  </dd>
                </div>
              ))}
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
          {stop.note}
        </p>
      </div>
      <a
        href={stop.href}
        target="_blank"
        rel="noopener noreferrer"
        className="btn"
        data-hover
      >
        {stop.kind === 'earned' ? 'Verify certificate' : 'See the cohort'}
      </a>
    </div>
  )
}
