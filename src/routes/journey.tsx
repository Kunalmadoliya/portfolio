import { useRef, useState } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Gym } from '@/components/learn/Gym'
import { Made } from '@/components/learn/Made'
import { StopDetail } from '@/components/learn/StopDetail'
import { Streaks } from '@/components/learn/Streaks'
import { Subjects } from '@/components/learn/Subjects'
import { Trail } from '@/components/learn/Trail'
import { useLearn } from '@/components/learn/useLearn'
import { UPCOMING_CERTIFICATES } from '@/content'
import { TRACKS } from '@/learn'
import { journeyStops, plannedClasses } from '@/lib/journey'
import { getLearnState } from '@/lib/learn.functions'
import {
  PERSON_ID,
  SITE_URL,
  breadcrumbs,
  ldScript,
  pageMeta,
  personSchema,
} from '@/lib/site'

const TITLE = 'My 2027 plans, class by class | Kunal Madoliya'
const DESCRIPTION =
  'My 2027 learning journey in the open: software development, DSA, system design and generative AI. Every class I attend or miss, the notes and blogs I write, and my gym calendar.'

export const Route = createFileRoute('/journey')({
  loader: () => getLearnState(),
  head: () => ({
    ...pageMeta({ title: TITLE, description: DESCRIPTION, path: '/journey' }),
    scripts: [
      ldScript({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            '@id': `${SITE_URL}/journey#page`,
            url: `${SITE_URL}/journey`,
            name: 'My 2027 plans',
            description: DESCRIPTION,
            inLanguage: 'en',
            author: { '@id': PERSON_ID },
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: TRACKS.map((t, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: t.name,
                url: `${SITE_URL}/learn/${t.slug}`,
              })),
            },
          },
          breadcrumbs([{ name: 'Journey', path: '/journey' }]),
          personSchema(),
        ],
      }),
    ],
  }),
  component: JourneyPage,
})

function JourneyPage() {
  const { ok, classes, work, done, gym, gymReady, gymGoal, now } = useLearn(Route.useLoaderData())
  const known = ok && classes.length > 0
  const road = known ? classes : plannedClasses()
  const { stops, here } = journeyStops(road, now)
  const [picked, setPicked] = useState<string | null>(null)
  const [whole, setWhole] = useState(false)
  const detail = useRef<HTMLDivElement>(null)
  const stop = stops.find((s) => s.id === picked) ?? stops[here]
  const pick = (id: string) => {
    setPicked(id)
    window.requestAnimationFrame(() =>
      detail.current?.scrollIntoView({ block: 'nearest' }),
    )
  }
  const count = road.filter((c) => c.status !== 'off').length

  return (
    <main id="main" className="blog wrap">
      <header className="journey-head">
        <p className="journey-new">
          <span className="new-tag">New</span> Started 27 Dec 2026
        </p>
        <h1 className="journey-title">
          My 2027 plans. <span>Can I do this?</span>
        </h1>
        <p className="journey-lede">
          {count} classes, {TRACKS.length} subjects and{' '}
          {UPCOMING_CERTIFICATES.length} certificates to earn, and a gym
          habit to build. One step at a time.
        </p>
      </header>

      <section aria-label="The road through 2027" className="journey-road">
        <Trail
          stops={stops}
          here={here}
          now={now}
          known={known}
          selected={stop.id}
          onSelect={pick}
          short={!whole}
        />
        <button
          type="button"
          className="btn trail-more"
          aria-expanded={whole}
          onClick={() => setWhole(!whole)}
        >
          {whole ? 'Show less' : `Show all ${count} classes`}
        </button>
        <div ref={detail} className="stop-spot">
          <StopDetail stop={stop} work={work} now={now} known={known} />
        </div>
      </section>

      {known && (
        <section aria-labelledby="streaks-title" className="journey-block">
          <h2 id="streaks-title">Am I keeping up?</h2>
          <p className="journey-note">
            I want to be there live for every class. If I miss one, it shows here.
          </p>
          <Streaks classes={classes} now={now} />
        </section>
      )}

      {gymReady && (
        <section aria-labelledby="gym-title" className="journey-block">
          <h2 id="gym-title">Getting fit too</h2>
          <p className="journey-note">
            I mark every gym day, rest day and missed day here.
          </p>
          <Gym days={gym} goal={gymGoal} now={now} />
        </section>
      )}

      {work.length > 0 && (
        <section aria-labelledby="made-title" className="journey-block">
          <h2 id="made-title">What I’ve made so far</h2>
          <Made work={work} />
        </section>
      )}

      <section aria-labelledby="subjects-title" className="journey-block">
        <h2 id="subjects-title">What I’m learning</h2>
        <Subjects done={new Set(done)} />
      </section>

      <p className="journey-end">
        Last year’s work is in <Link to="/notes">my 2026 notes</Link>.
      </p>
    </main>
  )
}
