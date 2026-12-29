import { Link } from '@tanstack/react-router'
import { SocialTile } from './SocialIcon'
import { PROFILE } from '@/content'
import { coverAt } from '@/lib/utils'
import { formatViews } from '@/lib/views'
import type { ArticleSummary } from '@/lib/data'

export function Writing({ articles }: { articles: ArticleSummary[] }) {
  const sorted = [
    ...articles.filter((a) => a.tags.includes('ai')),
    ...articles.filter((a) => !a.tags.includes('ai')),
  ].slice(0, 6)

  return (
    <section id="writing" className="section wrap" aria-labelledby="writing-title">
      <div className="section-head">
        <h2 id="writing-title">Writing</h2>
        <p className="section-note">I write about what I learn while building with AI.</p>
      </div>

      <div className="writing">
        <div className="articles">
          {sorted.length > 0 ? (
            <ul className="article-list">
              {sorted.map((a) => (
                <li key={a.id} className="article">
                  <Link
                    className="article-link"
                    to="/blog/$slug"
                    params={{ slug: a.slug }}
                    data-hover
                    data-preview={a.cover ?? undefined}
                    data-preview-label={a.reactions === null ? undefined : `${a.reactions} reactions`}
                  >
                    <span className="article-title">{a.title}</span>
                  </Link>
                  {a.cover && <img className="article-thumb" src={coverAt(a.cover, 500)} alt="" loading="lazy" decoding="async" width={500} height={210} />}
                  <span className="article-meta">
                      {a.date}, {a.readingMinutes} min read
                      {a.views !== null && `, ${formatViews(a.views)}`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty">
              <p>Articles couldn’t be loaded right now. They’re all on dev.to.</p>
              <a className="btn" href={PROFILE.devto} target="_blank" rel="noopener noreferrer" data-hover>
                Read on dev.to
              </a>
            </div>
          )}

          <Link className="btn btn-solid more-btn" to="/blog" data-hover>
            Read all {articles.length > 0 ? `${articles.length} articles` : 'articles'}
          </Link>
        </div>

        <aside className="elsewhere" aria-label="Elsewhere">
          <a className="channel" href={PROFILE.x} target="_blank" rel="noopener noreferrer me" data-hover>
            <span className="channel-name with-icon">
              <SocialTile name="x" size={24} />X
            </span>
            <span className="channel-handle">{PROFILE.xHandle}</span>
            <span className="channel-note">Short posts about what I’m building.</span>
            <span className="channel-cta">Follow on X</span>
          </a>
          <a className="channel" href={PROFILE.devto} target="_blank" rel="noopener noreferrer me" data-hover>
            <span className="channel-name with-icon">
              <SocialTile name="devto" size={24} />dev.to
            </span>
            <span className="channel-handle">@{PROFILE.devtoUser}</span>
            <span className="channel-note">Where my articles are first published.</span>
            <span className="channel-cta">Follow on dev.to</span>
          </a>
          <Link className="channel" to="/notes" data-hover>
            <span className="channel-name">Notes</span>
            <span className="channel-handle">2026 learning recap</span>
            <span className="channel-note">Everything I studied this year, from RAG to system design, summarised.</span>
            <span className="channel-cta">Read my notes</span>
          </Link>
        </aside>
      </div>
    </section>
  )
}
