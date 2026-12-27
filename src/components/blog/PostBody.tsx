import { memo, useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { QuizRun } from './QuizRun'
import { PollCard } from './Widgets'
import type { Segment } from '@/lib/markdown'
import { getResults, sendAnswer } from '@/lib/posts.functions'
import type { Results } from '@/lib/posts.functions'

const HtmlPart = memo(function HtmlPart({ html }: { html: string }) {
  return <div className="prose-part" dangerouslySetInnerHTML={{ __html: html }} />
})

export function PostBody({
  postId,
  segments,
  title,
  url,
  proseRef,
  preview = false,
}: {
  postId: string
  segments: Segment[]
  title: string
  url: string
  proseRef?: RefObject<HTMLDivElement | null>
  preview?: boolean
}) {
  const [results, setResults] = useState<Results>({})
  const interactive = segments.some((s) => s.type !== 'html')

  useEffect(() => {
    if (!interactive || preview) return
    let live = true
    getResults({ data: postId })
      .then((r) => live && setResults((now) => ({ ...r, ...now })))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [interactive, preview, postId])

  if (segments.length === 1 && segments[0].type === 'html') {
    return <div className="prose" ref={proseRef} dangerouslySetInnerHTML={{ __html: segments[0].html }} />
  }

  const send = async (blockId: string, choice: string) => {
    if (preview) setResults((r) => ({ ...r, [blockId]: { mine: choice, counts: { [choice]: 1 } } }))
    else setResults(await sendAnswer({ data: { postId, blockId, choice } }))
  }

  const quizzes = segments.filter((s) => s.type === 'quiz')

  return (
    <div className="prose" ref={proseRef}>
      {segments.map((s, i) => {
        if (s.type === 'html') return <HtmlPart key={i} html={s.html} />
        if (s.type === 'quiz') return null
        return (
          <PollCard
            key={preview ? `${s.id}|${s.question}|${s.options.join('|')}` : s.id}
            block={s}
            result={Object.hasOwn(results, s.id) ? results[s.id] : undefined}
            send={(choice) => send(s.id, choice)}
          />
        )
      })}
      {quizzes.length > 0 && <QuizRun quizzes={quizzes} results={results} send={send} title={title} url={url} />}
    </div>
  )
}
