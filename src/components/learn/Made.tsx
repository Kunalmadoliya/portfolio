import { useState } from 'react'
import { WORK_NAME, formatClassDate } from '@/lib/attendance'
import type { WorkItem } from '@/lib/attendance'

const FIRST = 6

export function Made({ work }: { work: WorkItem[] }) {
  const [all, setAll] = useState(false)
  return (
    <>
      <ul className="made">
        {(all ? work : work.slice(0, FIRST)).map((w) => (
          <li key={w.id}>
            <span className="made-kind">{WORK_NAME[w.kind]}</span>
            {w.url ? (
              <a href={w.url} className="made-title" data-hover>
                {w.title}
              </a>
            ) : (
              <span className="made-title">{w.title}</span>
            )}
            <span className="made-date">{formatClassDate(w.date)}</span>
          </li>
        ))}
      </ul>
      {!all && work.length > FIRST && (
        <button type="button" className="btn more-btn" onClick={() => setAll(true)}>
          Show all {work.length}
        </button>
      )}
    </>
  )
}
