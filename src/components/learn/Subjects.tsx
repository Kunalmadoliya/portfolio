import { Link } from '@tanstack/react-router'
import { TRACKS, topicCount } from '@/learn'
import type { Track } from '@/learn'

export function doneIn(track: Track, done: Set<string>) {
  return track.modules.reduce((sum, m) => sum + m.topics.filter((t) => done.has(t.id)).length, 0)
}

export function Stages({ track, done }: { track: Track; done: Set<string> }) {
  const total = topicCount(track)
  return (
    <span className="stages" role="progressbar" aria-label={`${track.name} progress`} aria-valuemin={0} aria-valuemax={total} aria-valuenow={doneIn(track, done)}>
      {track.modules.map((m) => {
        const share = m.topics.filter((t) => done.has(t.id)).length / m.topics.length
        return (
          <i key={m.slug} title={m.name} style={{ flexGrow: m.topics.length }}>
            <b style={{ transform: `scaleX(${share})` }} />
          </i>
        )
      })}
    </span>
  )
}

export function progressLine(track: Track, done: Set<string>) {
  const n = doneIn(track, done)
  const total = topicCount(track)
  if (n === total) return `All ${total} topics done.`
  const now = track.modules.find((m) => m.topics.some((t) => !done.has(t.id)))!
  if (n === 0) return `${track.starts}. First up: ${now.name}.`
  return `${n} of ${total} topics done. Now on: ${now.name}.`
}

export function Subjects({ done }: { done: Set<string> }) {
  return (
    <ul className="subjects">
      {TRACKS.map((t) => (
        <li key={t.slug} className="subject">
          <h3 className="subject-name">
            <Link to="/learn/$track" params={{ track: t.slug }} data-hover>
              {t.name}
            </Link>
          </h3>
          <p className="subject-now">{progressLine(t, done)}</p>
          <Stages track={t} done={done} />
          <p className="subject-size">
            {t.modules.length} stages, {topicCount(t)} topics
          </p>
        </li>
      ))}
    </ul>
  )
}
