import { useState } from 'react'
import type { BlockImage, PollBlock, QuizBlock } from '@/lib/blocks'
import type { BlockResult } from '@/lib/posts.functions'
import { cue } from '@/lib/feedback'

type Send = (choice: string) => Promise<void>

function share(counts: Record<string, number>, option: string) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  return total ? Math.round(((Object.hasOwn(counts, option) ? counts[option] : 0) / total) * 100) : 0
}

function Picture({ image }: { image: BlockImage | null }) {
  return image && <img className="widget-image" src={image.src} alt={image.alt} loading="lazy" decoding="async" />
}

export function QuizCard({ block, mine, result, onPick }: { block: QuizBlock; mine: string | null; result?: BlockResult; onPick: (choice: string) => void }) {
  const right = block.options[block.answer]
  const answered = mine !== null

  return (
    <div className="widget widget-quiz">
      <p className="widget-q">{block.question}</p>
      <Picture image={block.image} />
      <ul className="widget-options">
        {block.options.map((o) => {
          const state = !answered ? 'open' : o === right ? 'right' : o === mine ? 'wrong' : 'rest'
          return (
            <li key={o}>
              <button
                type="button"
                className={`option option-${state}`}
                disabled={answered}
                data-cue="none"
                data-hover
                onClick={() => {
                  cue(o === right ? 'toggle' : 'toggleOff')
                  onPick(o)
                }}
              >
                <span className="option-mark" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="16" height="16">
                    <path d={state === 'wrong' ? 'M7 7 17 17M17 7 7 17' : 'M6 12.5 10.5 17 18 8'} pathLength="1" />
                  </svg>
                </span>
                <span className="option-text">{o}</span>
                {state === 'right' && <span className="sr-only">, correct answer</span>}
                {o === mine && <span className="sr-only">, your answer</span>}
                {result && <span className="option-share">{share(result.counts, o)}%</span>}
              </button>
            </li>
          )
        })}
      </ul>
      <div aria-live="polite">
        {answered && (
          <p className="widget-why">
            <strong>{mine === right ? 'That’s right.' : `Not quite. The answer is “${right}”.`}</strong> {block.why}
          </p>
        )}
      </div>
    </div>
  )
}

export function PollCard({ block, result, send }: { block: PollBlock; result?: BlockResult; send: Send }) {
  const [sending, setSending] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const total = result ? Object.values(result.counts).reduce((a, b) => a + b, 0) : 0

  return (
    <section className="widget widget-poll" data-widget="" aria-label={`Poll: ${block.question}`}>
      <p className="widget-kind">Poll: what about you?</p>
      <p className="widget-q">{block.question}</p>
      <Picture image={block.image} />
      <ul className="widget-options">
        {block.options.map((o) => {
          const pct = result ? share(result.counts, o) : 0
          return (
            <li key={o}>
              <button
                type="button"
                className={`option option-poll${result ? ' is-counted' : ''}${(result?.mine ?? sending) === o ? ' is-mine' : ''}`}
                disabled={!!result || sending !== null}
                data-cue="none"
                data-hover
                onClick={() => {
                  setSending(o)
                  setFailed(false)
                  cue('toggle')
                  send(o)
                    .catch(() => setFailed(true))
                    .finally(() => setSending(null))
                }}
              >
                <span className="option-bar" style={{ transform: `scaleX(${pct / 100})` }} aria-hidden="true" />
                <span className="option-text">{o}</span>
                {result?.mine === o && <span className="option-you">Your vote</span>}
                {result && <span className="option-share">{pct}%</span>}
              </button>
            </li>
          )
        })}
      </ul>
      <p className="widget-foot" aria-live="polite">
        {failed
          ? 'Your vote didn’t go through. Try again.'
          : result
            ? `${total} ${total === 1 ? 'vote' : 'votes'} so far`
            : 'Vote to see what others picked.'}
      </p>
    </section>
  )
}
