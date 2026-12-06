import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { cue, isSoundOn, onSoundChange, setSound } from '@/lib/feedback'

const NAV = [
  { href: '/#work', label: 'Work' },
  { href: '/#dashboard', label: 'Dashboard' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#contact', label: 'Contact' },
]

export function Header() {
  const [sound, setSoundState] = useState(true)

  useEffect(() => {
    setSoundState(isSoundOn())
    return onSoundChange(setSoundState)
  }, [])

  return (
    <header className="header">
      <div className="wrap header-inner">
        <Link to="/" className="wordmark" data-hover>
          Kunal Madoliya
        </Link>
        <nav aria-label="Sections" className="nav">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} data-hover>
              {n.label}
            </a>
          ))}
          <Link to="/blog" className="nav-blog" data-hover activeProps={{ 'aria-current': 'page' }}>
            Blog
          </Link>
        </nav>
        <button
          type="button"
          className="sound"
          data-cue="none"
          data-hover
          aria-pressed={sound}
          onClick={() => {
            const next = !sound
            setSound(next)
            if (next) cue('toggle')
          }}
        >
          <span className="sound-bars" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {sound ? 'Sound on' : 'Sound off'}
        </button>
      </div>
    </header>
  )
}
