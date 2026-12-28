import type { CSSProperties } from 'react'
import { m, useReducedMotion } from 'framer-motion'
import { PixelMe } from './PixelMe'

const U = 30
const X = Math.cos(Math.PI / 6) * U
const Y = U / 2

type P3 = [number, number, number]

const flat = ([x, y, z]: P3): [number, number] => [(x - y) * X, (x + y) * Y - z * U]
const pts = (list: P3[]) => list.map((p) => flat(p).map((n) => n.toFixed(1)).join(',')).join(' ')

function Box({ at: [x, y, z], size: [w, d, h], c }: { at: P3; size: P3; c: string }) {
  return (
    <g style={{ '--c': `var(--gym-${c})` } as CSSProperties}>
      <polygon className="iso-left" points={pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])} />
      <polygon className="iso-right" points={pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])} />
      <polygon className="iso-top" points={pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])} />
    </g>
  )
}

function Flat({ points, c }: { points: P3[]; c: string }) {
  return <polygon points={pts(points)} style={{ fill: `var(--gym-${c})` }} />
}

const ring = (x: number, y: number, z: number, r: number): P3[] =>
  Array.from({ length: 28 }, (_, i) => {
    const a = (i / 28) * Math.PI * 2
    return [x, y + Math.cos(a) * r, z + Math.sin(a) * r]
  })

function Disc({ x, y, z, r, thick, c }: { x: number; y: number; z: number; r: number; thick: number; c: string }) {
  const layers = 5
  return (
    <g style={{ '--c': `var(--gym-${c})` } as CSSProperties}>
      {Array.from({ length: layers }, (_, i) => (
        <polygon key={i} className="iso-edge" points={pts(ring(x + (thick * i) / layers, y, z, r))} />
      ))}
      <polygon className="iso-top" points={pts(ring(x + thick, y, z, r))} />
      <polygon className="iso-right" points={pts(ring(x + thick, y, z, r * 0.24))} />
    </g>
  )
}

const BAR = { y: 2.6, z: 3.15 }
const PLATE = 0.24

function Plate({ i, side }: { i: number; side: -1 | 1 }) {
  const reduce = useReducedMotion()
  const x = side > 0 ? 8.35 + i * PLATE : 3.4 - i * PLATE
  const [dx, dy] = flat([side * 1.6, 0, 0])
  return (
    <m.g
      initial={reduce ? false : { opacity: 0, x: dx, y: dy }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: 0.15 + i * 0.09, ease: [0.23, 1, 0.32, 1] }}
    >
      <Disc x={x} y={BAR.y} z={BAR.z} r={i % 2 ? 0.86 : 0.98} thick={PLATE * 0.86} c={i % 2 ? 'heat' : 'signal'} />
    </m.g>
  )
}

function Barbell({ plates }: { plates: number }) {
  const order = Array.from({ length: plates }, (_, i) => i)
  const rod = (from: number, to: number, w: number) => (
    <Box at={[from, BAR.y - w / 2, BAR.z - w / 2]} size={[to - from, w, w]} c="steel" />
  )
  return (
    <g>
      {rod(1.35, 3.4, 0.16)}
      {[...order].reverse().map((i) => (
        <Plate key={i} i={i} side={-1} />
      ))}
      {rod(plates ? 3.62 : 3.4, 8.35, 0.12)}
      {rod(8.35, 10.4, 0.16)}
      {order.map((i) => (
        <Plate key={i} i={i} side={1} />
      ))}
    </g>
  )
}

function Dumbbell({ x, y, z, s }: { x: number; y: number; z: number; s: number }) {
  return (
    <>
      <Box at={[x, y, z]} size={[s, s, s]} c="ink" />
      <Box at={[x + s, y + s * 0.3, z + s * 0.3]} size={[0.35, s * 0.4, s * 0.4]} c="steel" />
      <Box at={[x + s + 0.35, y, z]} size={[s, s, s]} c="ink" />
    </>
  )
}

export function MiniGym({ plates }: { plates: number }) {
  const [px, py] = flat([4.3, 8.3, 0.08])
  return (
    <svg className="minigym" viewBox="-268 -152 580 500" role="img" aria-label={`Pixel Kunal lifting dumbbells in a tiny gym, with ${plates === 0 ? 'an empty bar' : `${plates} ${plates === 1 ? 'plate' : 'plates'} on each side of the bar`}`}>
      <Box at={[0, 0, -0.5]} size={[11.5, 9.5, 0.5]} c="floor" />
      <Box at={[-0.3, -0.3, -0.5]} size={[11.8, 0.3, 5.1]} c="wall" />
      <Box at={[-0.3, 0, -0.5]} size={[0.3, 9.5, 5.1]} c="wall" />

      <Flat c="glass" points={[[0, 2.2, 1.2], [0, 8.4, 1.2], [0, 8.4, 3.9], [0, 2.2, 3.9]]} />
      <Flat c="shine" points={[[0, 6.2, 1.2], [0, 7.2, 1.2], [0, 5.6, 3.9], [0, 4.6, 3.9]]} />

      <Flat c="rubber" points={[[2.4, 1, 0.01], [9.4, 1, 0.01], [9.4, 6.4, 0.01], [2.4, 6.4, 0.01]]} />

      <Box at={[0.5, 2.9, 0]} size={[0.9, 0.2, 1.5]} c="ink" />
      <Box at={[0.5, 3.1, 0.55]} size={[1, 4.4, 0.12]} c="steel" />
      {[3.35, 4.45, 5.55, 6.65].map((y, i) => (
        <Dumbbell key={y} x={0.52} y={y} z={0.67} s={0.26 + i * 0.03} />
      ))}
      <Box at={[0.5, 3.1, 1.3]} size={[0.8, 4.4, 0.12]} c="steel" />
      {[3.4, 4.5, 5.6, 6.7].map((y) => (
        <Dumbbell key={y} x={0.5} y={y} z={1.42} s={0.22} />
      ))}
      <Box at={[0.5, 7.5, 0]} size={[0.9, 0.2, 1.5]} c="ink" />

      <Box at={[4.1, 1.7, 0]} size={[0.26, 0.26, 4.3]} c="ink" />
      <Box at={[7.5, 1.7, 0]} size={[0.26, 0.26, 4.3]} c="ink" />
      <Box at={[4.1, 1.7, 4.3]} size={[3.66, 0.26, 0.24]} c="ink" />
      <Box at={[4.1, 1.96, 2.86]} size={[0.26, 0.75, 0.16]} c="ink" />
      <Box at={[7.5, 1.96, 2.86]} size={[0.26, 0.75, 0.16]} c="ink" />
      <Barbell plates={plates} />

      <Box at={[5.45, 2.6, 0]} size={[0.9, 0.24, 0.85]} c="ink" />
      <Box at={[5.45, 5.4, 0]} size={[0.9, 0.24, 0.85]} c="ink" />
      <Box at={[5.3, 2.4, 0.85]} size={[1.2, 3.5, 0.3]} c="signal" />

      <Box at={[2.5, 7.3, 0]} size={[3.7, 1.8, 0.08]} c="heat" />

      <Box at={[8.7, 6.3, 0]} size={[1.6, 2.8, 0.34]} c="ink" />
      <Flat c="belt" points={[[8.9, 6.5, 0.35], [10.1, 6.5, 0.35], [10.1, 8.95, 0.35], [8.9, 8.95, 0.35]]} />
      <Box at={[8.75, 6.35, 0.34]} size={[0.16, 0.16, 1.9]} c="steel" />
      <Box at={[10.05, 6.35, 0.34]} size={[0.16, 0.16, 1.9]} c="steel" />
      <Box at={[8.7, 6.25, 2.2]} size={[1.6, 0.34, 0.55]} c="ink" />

      <Box at={[6.9, 7.6, 0]} size={[0.5, 0.5, 0.45]} c="miss" />
      <Box at={[7, 7.7, 0.45]} size={[0.3, 0.3, 0.2]} c="steel" />

      <PixelMe x={px} y={py} size={3.7} />
    </svg>
  )
}
