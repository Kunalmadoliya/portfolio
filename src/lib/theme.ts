export type Theme = 'light' | 'dark'

const KEY = 'km-theme'
export const THEME_COLORS: Record<Theme, string> = { light: '#eef0ec', dark: '#121513' }

/** Runs inline in <head> before first paint, so the page never flashes the wrong theme. */
export const THEME_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('${KEY}');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t;var m=document.createElement('meta');m.name='theme-color';m.id='theme-color';m.content=t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}';document.head.appendChild(m)}catch(e){}})()`

export function currentTheme(): Theme {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function applyTheme(t: Theme, opts: { persist?: boolean } = {}) {
  const root = document.documentElement
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduce) {
    root.classList.add('theming')
    window.setTimeout(() => root.classList.remove('theming'), 350)
  }
  root.dataset.theme = t
  setThemeColor(t)
  if (opts.persist) {
    try {
      localStorage.setItem(KEY, t)
    } catch {}
  }
}

/** Follow the system setting until the visitor picks a theme themselves. */
export function followSystem(onChange: (t: Theme) => void) {
  const mq = matchMedia('(prefers-color-scheme: dark)')
  const handler = (e: MediaQueryListEvent) => {
    let saved: string | null = null
    try {
      saved = localStorage.getItem(KEY)
    } catch {}
    if (saved) return
    const t: Theme = e.matches ? 'dark' : 'light'
    applyTheme(t)
    onChange(t)
  }
  mq.addEventListener('change', handler)
  return () => mq.removeEventListener('change', handler)
}

/** The theme script owns this tag, so the router's head manager never fights over it. */
export function setThemeColor(t: Theme) {
  let m = document.getElementById('theme-color') as HTMLMetaElement | null
  if (!m) {
    m = document.createElement('meta')
    m.name = 'theme-color'
    m.id = 'theme-color'
    document.head.appendChild(m)
  }
  m.content = THEME_COLORS[t]
}
