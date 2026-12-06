import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

const W = 320
const H = 200
const OFFSET = 22

// A single floating preview that follows the cursor. Any element with
// data-preview="<image url>" shows it while hovered. Fine pointers only.
export function HoverPreview() {
  const reduce = useReducedMotion()
  const [enabled, setEnabled] = useState(false)
  const [src, setSrc] = useState<string | null>(null)
  const [label, setLabel] = useState('')
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 420, damping: 34, mass: 0.6 })

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!enabled) return
    let current: HTMLElement | null = null

    const place = (cx: number, cy: number, jump: boolean) => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      let px = cx + OFFSET
      let py = cy + OFFSET
      if (px + W > vw - 12) px = cx - W - OFFSET
      if (py + H > vh - 12) py = cy - H - OFFSET
      x.set(px)
      y.set(py)
      if (jump) {
        sx.jump(px)
        sy.jump(py)
      }
    }

    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-preview]')
      if (el !== current) {
        current = el
        if (el?.dataset.preview) {
          setSrc(el.dataset.preview)
          setLabel(el.dataset.previewLabel ?? '')
          place(e.clientX, e.clientY, true)
          return
        }
        setSrc(null)
      }
      if (current) place(e.clientX, e.clientY, false)
    }
    const hide = () => {
      current = null
      setSrc(null)
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('scroll', hide, { passive: true })
    document.documentElement.addEventListener('pointerleave', hide)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('scroll', hide)
      document.documentElement.removeEventListener('pointerleave', hide)
    }
  }, [enabled, x, y, sx, sy])

  if (!enabled) return null

  return (
    <motion.div
      className="hover-preview"
      style={{ left: reduce ? x : sx, top: reduce ? y : sy, width: W, height: H }}
      aria-hidden="true"
    >
      <AnimatePresence>
        {src && (
          <motion.div
            key={src}
            className="hover-preview-card"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, rotate: -1.5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.1 } }}
            transition={{ duration: 0.18, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <img src={src} alt="" />
            {label && <span className="hover-preview-label">{label}</span>}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
