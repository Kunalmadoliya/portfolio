import { useEffect, useRef, useState } from 'react'
import { QuizCard } from './Widgets'
import type { QuizBlock } from '@/lib/blocks'
import type { Results } from '@/lib/posts.functions'

export function QuizRun({
  quizzes,
  results,
  send,
  title,
  url,
}: {
  quizzes: QuizBlock[]
  results: Results
  send: (blockId: string, choice: string) => Promise<void>
  title: string
  url: string
}) {
  const [picks, setPicks] = useState<Record<string, string>>({})
  const [at, setAt] = useState<number | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const moved = useRef(false)

  const mine = (q: QuizBlock) => (Object.hasOwn(results, q.id) ? results[q.id].mine : Object.hasOwn(picks, q.id) ? picks[q.id] : null)
  const total = quizzes.length
  const open = quizzes.findIndex((q) => mine(q) === null)
  const now = at ?? (open === -1 ? total : open)
  const score = quizzes.filter((q) => mine(q) === q.options[q.answer]).length
  const quiz = now < total ? quizzes[now] : null

  const go = (i: number) => {
    moved.current = true
    setAt(i)
  }

  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    box.current?.focus({ preventScroll: true })
    box.current?.scrollIntoView({ block: 'nearest', behavior: 'auto' })
  }, [now])

  return (
    <section className="quiz" id="quiz" data-widget="" aria-labelledby="quiz-title">
      <header className="quiz-head">
        <h2 id="quiz-title">Did it stick?</h2>
        <p>{total === 1 ? 'One question on what you just read.' : `${total} questions on what you just read.`}</p>
        {total > 1 && (
          <ol className="quiz-steps" aria-label="Questions">
            {quizzes.map((q, i) => {
              const m = mine(q)
              const state = m === null ? 'open' : m === q.options[q.answer] ? 'right' : 'wrong'
              return (
                <li key={q.id}>
                  <button type="button" className={`quiz-step quiz-step-${state}`} aria-current={i === now ? 'step' : undefined} disabled={m === null && i !== now} onClick={() => go(i)}>
                    {i + 1}
                    <span className="sr-only">{state === 'open' ? ', not answered' : state === 'right' ? ', correct' : ', wrong'}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        )}
      </header>

      <div className="quiz-body" ref={box} tabIndex={-1}>
        {quiz ? (
          <>
            <QuizCard
              key={quiz.id}
              block={quiz}
              mine={mine(quiz)}
              result={Object.hasOwn(results, quiz.id) ? results[quiz.id] : undefined}
              onPick={(choice) => {
                setAt(now)
                setPicks((p) => ({ ...p, [quiz.id]: choice }))
                void send(quiz.id, choice).catch(() => {})
              }}
            />
            {total > 1 && mine(quiz) !== null && (
              <button type="button" className="btn btn-solid quiz-next" onClick={() => go(open === -1 ? (now + 1 < total ? now + 1 : total) : open)}>
                {open !== -1 ? 'Next question' : now + 1 < total ? 'Next answer' : 'See my score'}
              </button>
            )}
          </>
        ) : (
          <div className="quiz-score">
            <p className="quiz-score-line">
              <strong>{score}</strong> out of {total}
            </p>
            <p>{score === total ? 'All of them. You were really reading.' : 'Tap a number above to see what you missed.'}</p>
            <a
              className="btn"
              href={`https://x.com/intent/post?text=${encodeURIComponent(`I got ${score} of ${total} right in the quiz on “${title}”`)}&url=${encodeURIComponent(url)}`}
              target="_blank"
              rel="noopener noreferrer"
              data-hover
            >
              Share my score on X
            </a>
          </div>
        )}
      </div>
    </section>
  )
}
