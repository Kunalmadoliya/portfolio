// UI sounds and haptics.
//
// The sounds are the "sine" kit from SND (https://snd.dev), free for personal and
// commercial use. The kit's audio is one short sprite file, self-hosted in
// /public/sounds, and each cue plays a slice of it through Web Audio. The file is
// fetched only after the visitor first interacts with the page, as browsers require
// for audio, so it never slows down the first load.

type Cue = 'hover' | 'press' | 'open' | 'close' | 'toggle' | 'toggleOff'

const STORAGE_KEY = 'km-sound'
const listeners = new Set<(on: boolean) => void>()

/** Where each sound sits in the sprite, in seconds: [start, end]. */
const SPRITE = {
  button: [0, 0.1],
  tap_01: [30, 30.01],
  tap_02: [32, 32.01],
  tap_03: [34, 34.01],
  tap_04: [36, 36.01],
  tap_05: [38, 38.01],
  toggle_on: [42, 42.1],
  toggle_off: [40, 40.1],
  transition_up: [46, 46.101],
  transition_down: [44, 44.1],
} as const
type Sound = keyof typeof SPRITE
const TAPS: Sound[] = ['tap_01', 'tap_02', 'tap_03', 'tap_04', 'tap_05']

/** How loud each cue plays, from 0 to 1. Hover stays barely audible. */
const VOLUME: Record<Cue, number> = {
  hover: 0.1,
  press: 0.45,
  toggle: 0.5,
  toggleOff: 0.5,
  open: 0.45,
  close: 0.4,
}

let ctx: AudioContext | null = null
let master: GainNode | null = null
let sprite: AudioBuffer | null = null
let loading: Promise<void> | null = null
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
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return null
  ctx = new AC()
  master = ctx.createGain()
  master.gain.value = 0.6
  master.connect(ctx.destination)
  return ctx
}

/** Ogg is smallest; Safari gets the m4a copy. */
function spriteUrl() {
  const probe = document.createElement('audio')
  return probe.canPlayType('audio/ogg; codecs="vorbis"') ? '/sounds/snd-sine.ogg' : '/sounds/snd-sine.m4a'
}

function loadSprite(ac: AudioContext) {
  loading ??= fetch(spriteUrl())
    .then((r) => r.arrayBuffer())
    .then((buf) => ac.decodeAudioData(buf))
    .then((decoded) => {
      sprite = decoded
    })
    .catch(() => {
      // Sound is a nicety: if it fails to load, the site simply stays quiet.
      loading = null
    })
  return loading
}

/**
 * Play one slice of the sprite. `pitch` below 1 lowers it (0.6 is about a fifth
 * down), and `lowpass` cuts the bright top end, in Hz.
 */
function play(sound: Sound, volume: number, { pitch = 1, lowpass = 0 } = {}) {
  const ac = ctx
  if (!ac || !master || !sprite) return
  const [start, end] = SPRITE[sound]
  const src = ac.createBufferSource()
  src.buffer = sprite
  const gain = ac.createGain()
  gain.gain.value = volume
  src.playbackRate.value = pitch
  if (lowpass) {
    const filter = ac.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = lowpass
    filter.Q.value = 0.7
    src.connect(filter).connect(gain).connect(master)
  } else {
    src.connect(gain).connect(master)
  }
  src.start(ac.currentTime, start, end - start)
}

function vibrate(ms: number) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(ms)
    } catch {
      /* unsupported */
    }
  }
}

export function cue(kind: Cue) {
  if (typeof window === 'undefined') return

  if (kind === 'press' || kind === 'toggle' || kind === 'toggleOff') vibrate(4)
  if (kind === 'open') vibrate(5)
  if (kind === 'close') vibrate(3)

  if (!enabled) return
  const ac = audio()
  if (!ac) return
  if (ac.state === 'suspended') void ac.resume()
  if (!sprite) {
    // The first interaction starts the download; this one cue stays silent.
    void loadSprite(ac)
    return
  }

  switch (kind) {
    case 'hover': {
      const now = performance.now()
      if (now - lastHover < 120) return
      lastHover = now
      // Lower and darker than the kit's tap, so hover is a soft, bassy thud.
      play(TAPS[Math.floor(Math.random() * TAPS.length)], VOLUME.hover, { pitch: 0.6, lowpass: 900 })
      break
    }
    case 'press':
      play('button', VOLUME.press)
      break
    case 'toggle':
      play('toggle_on', VOLUME.toggle)
      break
    case 'toggleOff':
      play('toggle_off', VOLUME.toggleOff)
      break
    case 'open':
      play('transition_up', VOLUME.open)
      break
    case 'close':
      play('transition_down', VOLUME.close)
      break
  }
}

// One delegated listener set for the whole page: links and buttons click,
// anything marked data-hover ticks under a fine pointer.
export function attachGlobalFeedback() {
  const fine = window.matchMedia('(pointer: fine)').matches

  // Start fetching the sprite on the first real interaction, so the very first
  // click already has its sound.
  const warm = () => {
    if (!enabled) return
    const ac = audio()
    if (ac) {
      if (ac.state === 'suspended') void ac.resume()
      void loadSprite(ac)
    }
  }
  window.addEventListener('pointerdown', warm, { once: true, capture: true })
  window.addEventListener('keydown', warm, { once: true, capture: true })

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
    window.removeEventListener('pointerdown', warm, { capture: true })
    window.removeEventListener('keydown', warm, { capture: true })
    document.removeEventListener('click', onClick)
    document.removeEventListener('pointerover', onOver)
  }
}
