import { useState } from 'react'
import { SocialTile, type Social } from './SocialIcon'
import { PROFILE } from '@/content'
import { cue } from '@/lib/feedback'

const LINKS: { label: string; href: string; icon: Social }[] = [
  { label: 'GitHub', href: PROFILE.github, icon: 'github' },
  { label: 'LinkedIn', href: PROFILE.linkedin, icon: 'linkedin' },
  { label: 'X', href: PROFILE.x, icon: 'x' },
  { label: 'dev.to', href: PROFILE.devto, icon: 'devto' },
]

export function Contact() {
  const [copied, setCopied] = useState(false)

  return (
    <section id="contact" className="section wrap contact" aria-labelledby="contact-title">
      <h2 id="contact-title">Want to build something with AI together? Say hi.</h2>
      <p className="contact-note">
        I’m looking for AI engineer and full-stack roles where I can keep building things that solve real problems.
      </p>

      <div className="contact-row">
        <a className="email" href={`mailto:${PROFILE.email}`} data-hover>
          {PROFILE.email}
        </a>
        <button
          type="button"
          className="btn"
          data-cue="none"
          data-hover
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(PROFILE.email)
              cue('toggle')
              setCopied(true)
              window.setTimeout(() => setCopied(false), 1800)
            } catch {
              window.location.href = `mailto:${PROFILE.email}`
            }
          }}
        >
          {copied ? 'Copied' : 'Copy email'}
        </button>
      </div>

      <ul className="links">
        {LINKS.map((l) => (
          <li key={l.label}>
            <a href={l.href} target="_blank" rel="noopener noreferrer" data-hover className="with-icon">
              <SocialTile name={l.icon} size={22} />
              {l.label}
            </a>
          </li>
        ))}
      </ul>

    </section>
  )
}
