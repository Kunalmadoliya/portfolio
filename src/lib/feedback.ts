// Subtle UI sound and haptics. Every sound is synthesized with Web Audio,
// so there are no files to load. Audio starts only after the first user
// gesture, as browsers require.

type Cue = 'hover' | 'press' | 'open' | 'close' | 'toggle'

const STORAGE_KEY = 'km-sound'
const listeners = new Set<(on: boolean) => void>()

let ctx: AudioContext | null = null
let master: GainNode | null = null
let enabled = true
let lastHover = 0

export function initFeedback() {
  if (typeof window === 'undefined') return
  enabled = localStorage.getItem(STORAGE_KEY) !== 'off'
}

export function isSoundOn() {
  return enabled
}

export function setSound(on: boolean) {
  enabled = on
  localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  listeners.forEach((fn) => fn(on))
}

export function onSoundChange(fn: (on: boolean) => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

function audio() {
  if (ctx) return ctx
  const AC =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0.5
  master.connect(ctx.destination)
  return ctx
}

function tone(
  freq: number,
  endFreq: number,
  start: number,
  dur: number,
  peak: number,
  type: OscillatorType = 'sine',
) {
  const ac = ctx!
  const osc = ac.createOscillator()
  const gain = ac.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)
  osc.connect(gain).connect(master!)
  osc.start(start)
  osc.stop(start + dur + 0.02)
}

function noiseTick(start: number, peak: number) {
  const ac = ctx!
  const len = Math.floor(ac.sampleRate * 0.012)
  const buf = ac.createBuffer(1, len, ac.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3
  const src = ac.createBufferSource()
  src.buffer = buf
  const filter = ac.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 3200
  filter.Q.value = 1.4
  const gain = ac.createGain()
  gain.gain.value = peak
  src.connect(filter).connect(gain).connect(master!)
  src.start(start)
}

function vibrate(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern)
    } catch {
      /* unsupported */
    }
  }
}

export function cue(kind: Cue) {
  if (typeof window === 'undefined') return

  if (kind === 'press' || kind === 'toggle') vibrate(8)
  if (kind === 'open') vibrate([6, 30, 10])
  if (kind === 'close') vibrate(6)

  if (!enabled) return
  const ac = audio()
  if (!ac || !master) return
  if (ac.state === 'suspended') void ac.resume()
  const t = ac.currentTime + 0.005

  switch (kind) {
    case 'hover': {
      const now = performance.now()
      if (now - lastHover < 60) return
      lastHover = now
      noiseTick(t, 0.05)
      break
    }
    case 'press':
      tone(1800, 1100, t, 0.045, 0.06)
      break
    case 'toggle':
      tone(900, 900, t, 0.05, 0.05, 'triangle')
      tone(1350, 1350, t + 0.05, 0.06, 0.05, 'triangle')
      break
    case 'open':
      tone(660, 660, t, 0.07, 0.05, 'triangle')
      tone(990, 990, t + 0.06, 0.09, 0.045, 'triangle')
      break
    case 'close':
      tone(990, 990, t, 0.06, 0.04, 'triangle')
      tone(660, 660, t + 0.05, 0.08, 0.035, 'triangle')
      break
  }
}

// One delegated listener set for the whole page: links and buttons click,
// anything marked data-hover ticks under a fine pointer.
export function attachGlobalFeedback() {
  const fine = window.matchMedia('(pointer: fine)').matches

  const onClick = (e: MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('a, button')
    if (!el || el.dataset.cue === 'none') return
    cue('press')
  }

  let lastTarget: Element | null = null
  const onOver = (e: PointerEvent) => {
    if (!fine) return
    const el = (e.target as HTMLElement).closest('[data-hover]')
    if (el && el !== lastTarget) cue('hover')
    lastTarget = el
  }

  document.addEventListener('click', onClick)
  document.addEventListener('pointerover', onOver)
  return () => {
    document.removeEventListener('click', onClick)
    document.removeEventListener('pointerover', onOver)
  }
}
