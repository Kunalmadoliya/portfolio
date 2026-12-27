export type Theme = 'light' | 'dark'

const KEY = 'km-theme'
export const THEME_COLORS: Record<Theme, string> = { light: '#eef0ec', dark: '#121513' }

export const THEME_SCRIPT = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('${KEY}');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t;var m=document.createElement('meta');m.name='theme-color';m.id='theme-color';m.content=t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}';document.head.appendChild(m)}catch(e){}})()`

export function currentTheme(): Theme {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

export function applyTheme(t: Theme, opts: { persist?: boolean; fade?: boolean } = {}) {
  const root = document.documentElement
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reduce && opts.fade !== false) {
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

type ViewTransitionDoc = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> }
}

export function switchTheme(t: Theme, from: HTMLElement, update: () => void) {
  const doc = document as ViewTransitionDoc
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!doc.startViewTransition || reduce) {
    applyTheme(t, { persist: true })
    update()
    return
  }

  const box = from.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

  const r0 = Math.max(box.width, box.height) / 2
  const root = document.documentElement
  root.classList.add('theme-switching')

  const transition = doc.startViewTransition(() => {
    applyTheme(t, { persist: true, fade: false })
    update()
  })
  transition.ready
    .then(() => {
      const anim = root.animate(
        { clipPath: [`circle(${r0}px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        {
          duration: innerWidth < 640 ? 480 : 560,
          easing: 'cubic-bezier(0.2, 0, 0, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      )
      return anim.finished
    })
    .catch(() => {})
    .finally(() => root.classList.remove('theme-switching'))
}
