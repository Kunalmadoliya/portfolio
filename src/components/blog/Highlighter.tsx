import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { cue } from '@/lib/feedback'

// A floating toolbar on blog posts for reading with a pen in hand: highlight passages,
// erase highlights, email them to yourself, or print the article with them.
//
// Highlights are saved in this browser only (localStorage), keyed by the post. Each one
// is stored as a start and end position in the article's text, so it can be painted
// back on the next visit even though the article HTML is rebuilt on every load.

type Mode = 'off' | 'highlight' | 'erase'
type Highlight = { id: string; start: number; end: number; text: string }

const MARK = 'hl'

function storageKey(slug: string) {
  return `km-hl:${slug}`
}

function loadSaved(slug: string): Highlight[] {
  try {
    const raw = localStorage.getItem(storageKey(slug))
    const list = raw ? (JSON.parse(raw) as Highlight[]) : []
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function save(slug: string, list: Highlight[]) {
  try {
    if (list.length) localStorage.setItem(storageKey(slug), JSON.stringify(list))
    else localStorage.removeItem(storageKey(slug))
  } catch {
    /* storage full or blocked: highlights just won't persist */
  }
}

/** Character offset of a point inside `root`, counted over its text. */
function offsetOf(root: HTMLElement, node: Node, offset: number) {
  const r = document.createRange()
  r.selectNodeContents(root)
  r.setEnd(node, offset)
  return r.toString().length
}

/** Wrap the text between two offsets in <mark> elements, one per text node it crosses. */
function paint(root: HTMLElement, h: Highlight) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const parts: { node: Text; from: number; to: number }[] = []
  let pos = 0
  for (let n = walker.nextNode() as Text | null; n; n = walker.nextNode() as Text | null) {
    const len = n.data.length
    const from = Math.max(h.start, pos)
    const to = Math.min(h.end, pos + len)
    // Skip the blank text between block elements, so marks never land inside a <ul> or <table>.
    if (from < to && n.data.slice(from - pos, to - pos).trim()) parts.push({ node: n, from: from - pos, to: to - pos })
    pos += len
    if (pos >= h.end) break
  }
  for (const { node, from, to } of parts) {
    let target = node
    if (from > 0) target = target.splitText(from)
    if (to - from < target.data.length) target.splitText(to - from)
    const mark = document.createElement('mark')
    mark.className = MARK
    mark.dataset.hl = h.id
    target.parentNode?.insertBefore(mark, target)
    mark.appendChild(target)
  }
}

function unpaint(root: HTMLElement, id?: string) {
  const marks = root.querySelectorAll<HTMLElement>(id ? `mark.${MARK}[data-hl="${id}"]` : `mark.${MARK}`)
  marks.forEach((m) => m.replaceWith(...Array.from(m.childNodes)))
  root.normalize()
}

function selectionIn(root: HTMLElement): Range | null {
  const sel = window.getSelection()
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null
  const range = sel.getRangeAt(0)
  if (!root.contains(range.commonAncestorContainer)) return null
  return range.toString().trim() ? range : null
}

export function Highlighter({
  slug,
  title,
  url,
  proseRef,
}: {
  slug: string
  title: string
  url: string
  proseRef: RefObject<HTMLDivElement | null>
}) {
  const reduce = useReducedMotion()
  const [mode, setMode] = useState<Mode>('off')
  const [list, setList] = useState<Highlight[]>([])
  const [hasSelection, setHasSelection] = useState(false)
  const listRef = useRef<Highlight[]>([])
  const lastRange = useRef<{ range: Range; at: number } | null>(null)
  const [touch, setTouch] = useState(false)

  const commit = useCallback(
    (next: Highlight[]) => {
      listRef.current = next
      setList(next)
      save(slug, next)
    },
    [slug],
  )

  // Paint saved highlights back on when the article loads.
  useEffect(() => {
    const root = proseRef.current
    if (!root) return
    const saved = loadSaved(slug)
    const total = root.textContent?.length ?? 0
    const valid = saved.filter((h) => h.end <= total)
    valid.forEach((h) => paint(root, h))
    listRef.current = valid
    setList(valid)
    return () => unpaint(root)
  }, [slug, proseRef])

  const addFromRange = useCallback(
    (range: Range) => {
      const root = proseRef.current
      if (!root) return false
      const start = offsetOf(root, range.startContainer, range.startOffset)
      const end = offsetOf(root, range.endContainer, range.endOffset)
      const text = range.toString().replace(/\s+/g, ' ').trim()
      // A selection is used once: forget it so a later tap can't apply it again.
      lastRange.current = null
      window.getSelection()?.removeAllRanges()
      if (!text || end <= start) return false
      if (listRef.current.some((h) => h.start === start && h.end === end)) return false
      const h: Highlight = { id: Math.random().toString(36).slice(2, 9), start, end, text }
      paint(root, h)
      commit([...listRef.current, h].sort((a, b) => a.start - b.start))
      cue('toggle')
      return true
    },
    [commit, proseRef],
  )

  const eraseIds = useCallback(
    (ids: string[]) => {
      const root = proseRef.current
      if (!root || !ids.length) return
      ids.forEach((id) => unpaint(root, id))
      commit(listRef.current.filter((h) => !ids.includes(h.id)))
      cue('toggleOff')
    },
    [commit, proseRef],
  )

  const eraseInRange = useCallback(
    (range: Range) => {
      const root = proseRef.current
      if (!root) return
      const start = offsetOf(root, range.startContainer, range.startOffset)
      const end = offsetOf(root, range.endContainer, range.endOffset)
      lastRange.current = null
      window.getSelection()?.removeAllRanges()
      eraseIds(listRef.current.filter((h) => h.start < end && h.end > start).map((h) => h.id))
    },
    [eraseIds, proseRef],
  )

  // Remember the latest selection inside the article, so a tap on the toolbar can still use it
  // after a phone has cleared the visible selection.
  useEffect(() => {
    const onPointer = (e: PointerEvent) => setTouch(e.pointerType === 'touch')
    document.addEventListener('pointerdown', onPointer, { passive: true })
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [])

  useEffect(() => {
    const onChange = () => {
      const root = proseRef.current
      const range = root && selectionIn(root)
      if (range) lastRange.current = { range: range.cloneRange(), at: Date.now() }
      setHasSelection(!!range)
    }
    document.addEventListener('selectionchange', onChange)
    return () => document.removeEventListener('selectionchange', onChange)
  }, [proseRef])

  // With a mouse or keyboard, letting go of a selection applies the current tool right away.
  useEffect(() => {
    const root = proseRef.current
    if (!root || mode === 'off') return
    root.classList.toggle('hl-highlighting', mode === 'highlight')
    root.classList.toggle('hl-erasing', mode === 'erase')

    const apply = () => {
      const range = selectionIn(root)
      if (!range) return
      if (mode === 'highlight') addFromRange(range)
      else eraseInRange(range)
    }
    // A finger is still adjusting the selection handles when it lifts, so touch waits for
    // the "Highlight selection" button instead.
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') window.setTimeout(apply, 0)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Shift' || e.key.startsWith('Arrow')) window.setTimeout(apply, 0)
    }
    const onClick = (e: MouseEvent) => {
      if (mode !== 'erase') return
      const mark = (e.target as HTMLElement).closest<HTMLElement>(`mark.${MARK}`)
      if (!mark?.dataset.hl) return
      e.preventDefault()
      eraseIds([mark.dataset.hl])
    }
    document.addEventListener('pointerup', onUp)
    root.addEventListener('keyup', onKey)
    root.addEventListener('click', onClick)
    return () => {
      root.classList.remove('hl-highlighting', 'hl-erasing')
      document.removeEventListener('pointerup', onUp)
      root.removeEventListener('keyup', onKey)
      root.removeEventListener('click', onClick)
    }
  }, [mode, proseRef, addFromRange, eraseInRange, eraseIds])

  // Escape leaves either tool.
  useEffect(() => {
    if (mode === 'off') return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMode('off')
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode])

  const pendingRange = () => {
    const root = proseRef.current
    if (!root) return null
    const live = selectionIn(root)
    if (live) return live
    const last = lastRange.current
    return last && Date.now() - last.at < 4000 ? last.range : null
  }

  const onHighlighter = () => {
    // If text is already selected, the marker just marks it.
    const range = pendingRange()
    if (range && addFromRange(range)) {
      lastRange.current = null
      return
    }
    setMode((m) => (m === 'highlight' ? 'off' : 'highlight'))
    cue(mode === 'highlight' ? 'toggleOff' : 'toggle')
  }

  const onEraser = () => {
    const range = pendingRange()
    if (range && mode !== 'erase') {
      lastRange.current = null
      eraseInRange(range)
      return
    }
    setMode((m) => (m === 'erase' ? 'off' : 'erase'))
    cue(mode === 'erase' ? 'toggleOff' : 'toggle')
  }

  const clearAll = () => {
    eraseIds(listRef.current.map((h) => h.id))
    setMode('off')
  }

  const emailHref = () => {
    const lines = [`My highlights from "${title}" by Kunal Madoliya`, url, '']
    let body = lines.join('\n')
    let shown = 0
    for (const h of list) {
      const quote = h.text.length > 300 ? `${h.text.slice(0, 300).trimEnd()}…` : h.text
      const next = `\n${shown + 1}. "${quote}"\n`
      if (body.length + next.length > 1700) break
      body += next
      shown++
    }
    if (shown < list.length) body += `\n...and ${list.length - shown} more on the page.\n`
    const subject = `My notes: ${title}`
    return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  const print = () => {
    setMode('off')
    cue('press')
    window.setTimeout(() => window.print(), 50)
  }

  const count = list.length
  const hint =
    mode === 'highlight'
      ? touch
        ? 'Select text, then tap Highlight.'
        : 'Select any text to highlight it.'
      : mode === 'erase'
        ? 'Click a highlight to erase it.'
        : null
  // Keep the toolbar's own selection-preserving behaviour: pressing a button must not
  // clear a phone's text selection before the click handler can read it.
  const keepSelection = (e: React.PointerEvent | React.MouseEvent) => e.preventDefault()

  return (
    <div className="hl-dock" data-print="hide">
      <AnimatePresence>
        {mode !== 'off' && (
          <motion.div
            key={mode}
            className="hl-hint"
            role="status"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
          >
            {mode === 'highlight' && touch && hasSelection ? (
              <button type="button" className="hl-hint-action" data-cue="none" onPointerDown={keepSelection} onMouseDown={keepSelection} onClick={onHighlighter}>
                Highlight selection
              </button>
            ) : (
              <span>{hint}</span>
            )}
            {mode === 'erase' && count > 0 && (
              <button type="button" className="hl-hint-action" data-cue="none" onClick={clearAll}>
                Erase all
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="hl-tools" role="toolbar" aria-label="Notes tools">
        <button
          type="button"
          className="hl-btn hl-btn-marker"
          aria-pressed={mode === 'highlight'}
          aria-label={count ? `Highlighter, ${count} highlights` : 'Highlighter'}
          title="Highlight text"
          data-cue="none"
          data-hover
          onPointerDown={keepSelection}
          onMouseDown={keepSelection}
          onClick={onHighlighter}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M14.5 4.5 19.5 9.5 11 18H6v-5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M12.5 6.5 17.5 11.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M3 21h9" stroke="var(--hl-ink)" strokeWidth="3" strokeLinecap="round" />
          </svg>
          {count > 0 && <span className="hl-count" aria-hidden="true">{count}</span>}
        </button>

        <button
          type="button"
          className="hl-btn"
          aria-pressed={mode === 'erase'}
          aria-label="Eraser"
          title={count ? 'Erase highlights' : 'Nothing to erase yet'}
          disabled={count === 0}
          data-cue="none"
          data-hover
          onPointerDown={keepSelection}
          onMouseDown={keepSelection}
          onClick={onEraser}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M8.5 19 3.8 14.3a1.5 1.5 0 0 1 0-2.1l8.4-8.4a1.5 1.5 0 0 1 2.1 0l5.9 5.9a1.5 1.5 0 0 1 0 2.1L13 19z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M8.2 7.8 16.2 15.8M8.5 19H21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>

        {count > 0 ? (
          <a className="hl-btn" href={emailHref()} aria-label="Email my highlights to myself" title="Email my highlights" data-hover>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="m3.5 6.5 8.5 6.5 8.5-6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
          </a>
        ) : (
          <button type="button" className="hl-btn" disabled aria-label="Email my highlights to myself" title="Highlight something first">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="m3.5 6.5 8.5 6.5 8.5-6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            </svg>
          </button>
        )}

        <button type="button" className="hl-btn" aria-label="Print this article" title="Print" data-cue="none" data-hover onClick={print}>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M7 9V3h10v6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
            <rect x="3" y="9" width="18" height="8" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M7 14h10v7H7z" fill="var(--surface)" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
