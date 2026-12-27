import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { SocialTile } from './SocialIcon'
import { Link, useRouterState } from '@tanstack/react-router'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { PROFILE } from '@/content'
import { cue, isSoundOn, onSoundChange, setSound } from '@/lib/feedback'
import { setThemeColor, currentTheme, followSystem, switchTheme, type Theme } from '@/lib/theme'

const SECTIONS = [
  { href: '/#work', label: 'Work' },
  { href: '/#dashboard', label: 'Dashboard' },
  { href: '/#experience', label: 'Experience' },
  { href: '/#contact', label: 'Contact' },
]

const PAGES = [
  { to: '/journey', label: 'Journey', note: 'New: my 2027 plans', isNew: true },
  { to: '/blog', label: 'Blog', note: 'Articles', isNew: false },
  { to: '/notes', label: 'Notes', note: 'What I learned', isNew: false },
] as const

export function Header() {
  const [sound, setSoundState] = useState(true)
  const [theme, setTheme] = useState<Theme>('light')
  const [open, setOpen] = useState(false)
  const reduce = useReducedMotion()
  const menuRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const location = useRouterState({ select: (s) => s.location })

  useEffect(() => {
    setSoundState(isSoundOn())
    return onSoundChange(setSoundState)
  }, [])

  useEffect(() => {
    const t = currentTheme()
    setTheme(t)
    setThemeColor(t)
    return followSystem(setTheme)
  }, [])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.hash])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('menu-open', open)
    if (!open) return
    menuRef.current?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
    }
    const onResize = () => {
      if (window.innerWidth > 760) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      root.classList.remove('menu-open')
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  const dark = theme === 'dark'
  const close = () => setOpen(false)

  return (
    <>
      <header className="header">
        <div className="wrap header-inner">
          <Link to="/" className="wordmark" data-hover>
            Kunal Madoliya
          </Link>
          <nav aria-label="Main" className="nav">
            {SECTIONS.map((n) => (
              <a key={n.href} href={n.href} data-hover>
                {n.label}
              </a>
            ))}
            {PAGES.map((p) => (
              <Link key={p.to} to={p.to} data-hover activeProps={{ 'aria-current': 'page' }}>
                {p.label}
                {p.isNew && <span className="nav-new">New</span>}
              </Link>
            ))}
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
              onClick={(e) => {
                const next: Theme = dark ? 'light' : 'dark'
                cue(next === 'dark' ? 'toggleOff' : 'toggle')
                switchTheme(next, e.currentTarget, () => flushSync(() => setTheme(next)))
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
            <button
              ref={btnRef}
              type="button"
              className="menu-btn"
              data-cue="none"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              onClick={() => {
                cue(open ? 'close' : 'open')
                setOpen(!open)
              }}
            >
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <line className="l1" x1="4" y1="7" x2="20" y2="7" />
                <line className="l2" x1="4" y1="12" x2="20" y2="12" />
                <line className="l3" x1="4" y1="17" x2="20" y2="17" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            className="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.2, 0.7, 0.2, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
          >
            <nav aria-label="Menu">
              <motion.ul
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: reduce ? 0 : 0.035 } } }}
              >
                {[...SECTIONS.map((s) => ({ ...s, kind: 'hash' as const })), ...PAGES.map((p) => ({ ...p, kind: 'page' as const }))].map(
                  (item) => (
                    <motion.li
                      key={item.label}
                      variants={{
                        hidden: reduce ? { opacity: 0 } : { opacity: 0, x: -10 },
                        show: { opacity: 1, x: 0, transition: { duration: 0.25 } },
                      }}
                    >
                      {item.kind === 'page' ? (
                        <Link to={item.to} onClick={close} activeProps={{ 'aria-current': 'page' }}>
                          {item.label}
                          <small>{item.note}</small>
                        </Link>
                      ) : (
                        <a href={item.href} onClick={close}>
                          {item.label}
                        </a>
                      )}
                    </motion.li>
                  ),
                )}
              </motion.ul>
            </nav>
            <div className="mobile-menu-foot">
              <a href={PROFILE.cv} target="_blank" rel="noopener noreferrer">
                Resume
              </a>
              <a href={PROFILE.github} target="_blank" rel="noopener noreferrer" className="with-icon">
                <SocialTile name="github" size={22} />
                GitHub
              </a>
              <a href={PROFILE.linkedin} target="_blank" rel="noopener noreferrer" className="with-icon">
                <SocialTile name="linkedin" size={22} />
                LinkedIn
              </a>
              <a href={PROFILE.x} target="_blank" rel="noopener noreferrer" className="with-icon">
                <SocialTile name="x" size={22} />
                X
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
