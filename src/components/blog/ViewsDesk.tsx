import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { SHOW_VIEWS_FROM, parsePage } from '@/lib/views'
import type { PageViews } from '@/lib/views'
import { NOTE_TOPICS } from '@/notes'

const FIRST = 8

function nameOf(page: string, titles: Record<string, string>) {
  const found = parsePage(page)
  if (!found) return page
  if (found.kind === 'blog') return titles[found.slug] ?? found.slug
  return `${NOTE_TOPICS.find((t) => t.slug === found.slug)?.name ?? found.slug} notes`
}

export function ViewsDesk({ report, titles }: { report: PageViews[] | null; titles: Record<string, string> }) {
  const [all, setAll] = useState(false)
  const sum = (key: 'total' | 'today' | 'week') => (report ?? []).reduce((n, r) => n + r[key], 0)

  return (
    <section aria-labelledby="views-title" className="learn-block">
      <div className="learn-block-head">
        <h2 id="views-title">Views</h2>
      </div>
      {report === null ? (
        <p className="learn-rule">Views couldn’t be loaded. If you haven’t since the last update, run npm run db:setup.</p>
      ) : (
        <>
          <dl className="gym-stats">
            <div>
              <dt>Today</dt>
              <dd>{sum('today')}</dd>
            </div>
            <div>
              <dt>Last 7 days</dt>
              <dd>{sum('week')}</dd>
            </div>
            <div>
              <dt>All time</dt>
              <dd>{sum('total')}</dd>
            </div>
          </dl>
          <p className="learn-rule">
            One reader counts once per page, after they stay 10 seconds and scroll. Your own visits don’t count while you’re signed in. Visitors see a
            page’s number once it reaches {SHOW_VIEWS_FROM}.
          </p>
          {report.length === 0 ? (
            <p className="learn-rule">No reads yet. The first one shows up here.</p>
          ) : (
            <ul className="desk">
              {(all ? report : report.slice(0, FIRST)).map((r) => {
                const found = parsePage(r.page)
                const name = nameOf(r.page, titles)
                return (
                  <li key={r.page} className="desk-row">
                    <div className="desk-id">
                      {found?.kind === 'notes' ? (
                        <Link to="/notes/$topic" params={{ topic: found.slug }} className="desk-title">
                          {name}
                        </Link>
                      ) : (
                        <Link to="/blog/$slug" params={{ slug: found?.slug ?? '' }} className="desk-title">
                          {name}
                        </Link>
                      )}
                      <span className="desk-date">
                        {r.today} today, {r.week} in the last 7 days
                      </span>
                    </div>
                    <span className="desk-views">
                      {r.total} <span className="sr-only">{r.total === 1 ? 'view' : 'views'} in total</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
          {!all && report.length > FIRST && (
            <button type="button" className="btn more-btn" onClick={() => setAll(true)}>
              Show all {report.length} pages
            </button>
          )}
        </>
      )}
    </section>
  )
}
