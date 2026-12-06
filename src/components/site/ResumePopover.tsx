import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { PROFILE } from '@/content'
import { cue } from '@/lib/feedback'

export function ResumePopover() {
  const [open, setOpen] = useState(false)
  const reduce = useReducedMotion()
  const id = useId()
  const wrapRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const timer = useRef<number>(0)
  const openRef = useRef(false)

  const set = (next: boolean) => {
    window.clearTimeout(timer.current)
    if (next === openRef.current) return
    openRef.current = next
    cue(next ? 'open' : 'close')
    setOpen(next)
  }

  const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        set(false)
        btnRef.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) set(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <div
      ref={wrapRef}
      className="resume"
      onPointerEnter={() => {
        if (!finePointer()) return
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => set(true), 90)
      }}
      onPointerLeave={() => {
        if (!finePointer()) return
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => set(false), 220)
      }}
      onBlur={(e) => {
        if (!wrapRef.current?.contains(e.relatedTarget as Node)) set(false)
      }}
    >
      <button
        ref={btnRef}
        type="button"
        className="btn"
        aria-expanded={open}
        aria-controls={id}
        data-cue="none"
        data-hover
        onClick={() => set(!openRef.current)}
      >
        View resume
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            role="dialog"
            aria-label="Resume preview"
            className="resume-pop"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ duration: 0.2, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <a
              className="resume-page"
              href={PROFILE.cv}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open my full resume in a new tab"
            >
              <img src="/resume-preview.webp" alt="" width={640} height={828} />
            </a>
            <div className="resume-actions">
              <a className="btn btn-solid" href={PROFILE.cv} download="Kunal-Madoliya-Resume.pdf" data-hover>
                Download PDF
              </a>
              <a className="btn" href={PROFILE.cv} target="_blank" rel="noopener noreferrer" data-hover>
                Open full
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
