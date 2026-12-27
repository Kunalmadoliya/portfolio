import { Link } from '@tanstack/react-router'
import { SocialTile } from '@/components/site/SocialIcon'
import type { Social } from '@/components/site/SocialIcon'
import { MANUAL_STATS, PROFILE } from '@/content'
import type { Stats } from '@/lib/data'

const LINKS: { name: Social; label: string; href: string }[] = [
  { name: 'devto', label: 'dev.to', href: PROFILE.devto },
  { name: 'x', label: 'X', href: PROFILE.x },
  { name: 'github', label: 'GitHub', href: PROFILE.github },
  { name: 'linkedin', label: 'LinkedIn', href: PROFILE.linkedin },
]

export function AuthorCard({ stats }: { stats?: Stats }) {
  return (
    <div className="author" itemScope itemType="https://schema.org/Person">
      <Link to="/" className="author-photo" aria-label="Kunal Madoliya, home page" itemProp="url" data-hover>
        <img src={PROFILE.avatarHero} alt="Pixel-art portrait of Kunal Madoliya" width={288} height={288} itemProp="image" decoding="async" />
      </Link>
      <div className="author-body">
        <p className="author-name" itemProp="name">
          Kunal Madoliya
        </p>
        <p className="author-bio" itemProp="description">
          AI engineer in New Delhi. I write about what I learn.
        </p>
        {stats?.devto && (
          <p className="author-facts">
            <b>{MANUAL_STATS.blogViews}</b> views and <b>{stats.devto.reactions}</b> reactions so far
          </p>
        )}
        <ul className="author-links">
          {LINKS.map((l) => (
            <li key={l.name}>
              <a href={l.href} target="_blank" rel="noopener noreferrer me" itemProp="sameAs" aria-label={l.label} title={l.label} data-hover>
                <SocialTile name={l.name} size={40} />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
