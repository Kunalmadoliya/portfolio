import { Link } from '@tanstack/react-router'
import { SocialTile } from '@/components/site/SocialIcon'
import { MANUAL_STATS, PROFILE } from '@/content'
import type { Stats } from '@/lib/data'

export function AuthorCard({ stats, compact = false }: { stats?: Stats; compact?: boolean }) {
  const facts: { value: string; label: string }[] = []
  if (stats?.devto && !compact) facts.push({ value: String(stats.devto.articles), label: 'articles' })
  if (stats && MANUAL_STATS.blogViews) facts.push({ value: MANUAL_STATS.blogViews, label: 'views' })
  if (stats?.devto) facts.push({ value: String(stats.devto.reactions), label: 'reactions' })
  if (stats?.github) facts.push({ value: String(stats.github.followers), label: 'GitHub followers' })

  return (
    <div className={`author${compact ? ' author-compact' : ''}`} itemScope itemType="https://schema.org/Person">
      <Link to="/" className="author-photo" aria-label="Kunal Madoliya, home page">
        <img
          src={PROFILE.avatarHero}
          alt="Pixel-art portrait of Kunal Madoliya"
          width={120}
          height={120}
          itemProp="image"
          fetchPriority={compact ? 'auto' : 'high'}
        />
      </Link>
      <div className="author-body">
        <p className="author-name">
          <Link to="/" itemProp="url" data-hover>
            <span itemProp="name">Kunal Madoliya</span>
          </Link>
        </p>
        <p className="author-bio" itemProp="description">
          {compact
            ? 'AI engineer in New Delhi. I build AI apps and write about what I learn.'
            : 'I’m an AI engineer in New Delhi. I build AI apps for problems I’ve run into myself, and I write here about what I learn along the way: RAG, AI agents, and building for the web.'}
        </p>
        {facts.length > 0 && (
          <ul className="author-facts">
            {facts.map((f) => (
              <li key={f.label}>
                <strong>{f.value}</strong> {f.label}
              </li>
            ))}
          </ul>
        )}
        <div className="author-links">
          <a href={PROFILE.devto} target="_blank" rel="noopener noreferrer me" itemProp="sameAs" data-hover className="with-icon">
            <SocialTile name="devto" size={20} />
            dev.to
          </a>
          <a href={PROFILE.x} target="_blank" rel="noopener noreferrer me" itemProp="sameAs" data-hover className="with-icon">
            <SocialTile name="x" size={20} />
            X
          </a>
          <a href={PROFILE.github} target="_blank" rel="noopener noreferrer me" itemProp="sameAs" data-hover className="with-icon">
            <SocialTile name="github" size={20} />
            GitHub
          </a>
          <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer me" itemProp="sameAs" data-hover className="with-icon">
            <SocialTile name="linkedin" size={20} />
            LinkedIn
          </a>
        </div>
      </div>
    </div>
  )
}
