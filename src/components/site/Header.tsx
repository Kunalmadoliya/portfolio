import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { cue, isSoundOn, onSoundChange, setSound } from '@/lib/feedback'
import { THEME_COLORS, applyTheme, currentTheme, followSystem, type Theme } from '@/lib/theme'

const NAV = [
  { href: '/#work', label: 'Work' },
  { href: '/#dashboard', label: 'Dashboard' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#contact', label: 'Contact' },
]

export function Header() {
  const [sound, setSoundState] = useState(true)
  const [theme, setTheme] = useState<Theme>('light')

  useEffect(() => {
    setSoundState(isSoundOn())
    return onSoundChange(setSoundState)
  }, [])

  useEffect(() => {
    const t = currentTheme()
    setTheme(t)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[t])
    return followSystem(setTheme)
  }, [])

  const dark = theme === 'dark'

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
        <div className="header-tools">
        <button
          type="button"
          className="theme-toggle"
          data-cue="none"
          data-hover
          aria-pressed={dark}
          aria-label="Dark mode"
          title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          onClick={() => {
            const next: Theme = dark ? 'light' : 'dark'
            applyTheme(next, { persist: true })
            setTheme(next)
            cue('toggle')
          }}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <mask id="moon-cut">
              <rect width="24" height="24" fill="#fff" />
              <circle className="theme-cut" cx="24" cy="4" r="7" fill="#000" />
            </mask>
            <circle className="theme-disc" cx="12" cy="12" r="5.5" fill="currentColor" mask="url(#moon-cut)" />
            <g className="theme-rays" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 1.5v2.5M12 20v2.5M1.5 12h2.5M20 12h2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8" />
            </g>
          </svg>
        </button>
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
          <span className="sound-label">{sound ? 'Sound on' : 'Sound off'}</span>
        </button>
        </div>
      </div>
    </header>
  )
}
