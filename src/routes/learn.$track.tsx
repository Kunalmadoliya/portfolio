import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { TRACKS, topicCount, trackBySlug } from '@/learn'
import { Roadmap } from '@/components/learn/Roadmap'
import { Stages, doneIn, progressLine } from '@/components/learn/Subjects'
import { useLearn } from '@/components/learn/useLearn'
import { getLearnState } from '@/lib/learn.functions'
import { PERSON_ID, SITE_URL, breadcrumbs, ldScript, pageMeta, personSchema } from '@/lib/site'

export const Route = createFileRoute('/learn/$track')({
  loader: ({ params }) => {
    if (!trackBySlug(params.track)) throw notFound()
    return getLearnState()
  },
  head: ({ params }) => {
    const t = trackBySlug(params.track)
    if (!t) return { meta: [{ title: 'Roadmap not found | Kunal Madoliya' }, { name: 'robots', content: 'noindex' }] }
    const path = `/learn/${t.slug}`
    const description = `${t.summary} My ${t.name.toLowerCase()} roadmap for 2027: ${t.modules.length} modules, ${topicCount(t)} topics, updated as I finish them.`
    return {
      ...pageMeta({ title: `${t.name} roadmap 2027 | Kunal Madoliya`, description, path }),
      scripts: [
        ldScript({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'LearningResource',
              '@id': `${SITE_URL}${path}#roadmap`,
              name: `${t.name} roadmap 2027`,
              description,
              url: `${SITE_URL}${path}`,
              inLanguage: 'en',
              isAccessibleForFree: true,
              learningResourceType: 'Roadmap',
              teaches: t.modules.map((m) => m.name),
              author: { '@id': PERSON_ID },
            },
            breadcrumbs([
              { name: 'Journey', path: '/journey' },
              { name: t.name, path },
            ]),
            personSchema(),
          ],
        }),
      ],
    }
  },
  notFoundComponent: () => (
    <main id="main" className="blog wrap">
      <div className="empty not-found">
        <h1 className="blog-title">That roadmap isn’t here</h1>
        <p>All four are listed on my journey page.</p>
        <Link to="/journey" className="btn btn-solid">
          See my journey
        </Link>
      </div>
    </main>
  ),
  component: TrackPage,
})

function TrackPage() {
  const { ok, done } = useLearn(Route.useLoaderData())
  const t = trackBySlug(Route.useParams().track)!
  const doneSet = new Set(done)

  return (
    <main id="main" className="blog wrap">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/" data-hover>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/journey" data-hover>
          Journey
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="crumb-current">
          {t.name}
        </span>
      </nav>

      <header className="learn-head">
        <h1 className="blog-title">{t.name}</h1>
        <p className="notes-lede">{t.summary}</p>
        <p className="track-source">
          {t.starts}
          {t.source && (
            <>
              . Follows the{' '}
              <a href={t.source.href} target="_blank" rel="noopener noreferrer" data-hover>
                {t.source.label}
              </a>
              .
            </>
          )}
        </p>
        {ok && (
          <div className="learn-progress">
            <Stages track={t} done={doneSet} />
            <span className="track-count">{doneIn(t, doneSet) > 0 ? progressLine(t, doneSet) : `${t.modules.length} stages, ${topicCount(t)} topics`}</span>
          </div>
        )}
      </header>

      <section aria-labelledby="road-title" className="learn-block">
        <div className="learn-block-head">
          <h2 id="road-title">Roadmap</h2>
        </div>
        <Roadmap track={t} done={doneSet} />
      </section>

      <nav aria-label="Other roadmaps" className="notes-jump">
        {TRACKS.filter((x) => x.slug !== t.slug).map((x) => (
          <Link key={x.slug} to="/learn/$track" params={{ track: x.slug }} className="tag" data-hover>
            {x.name}
          </Link>
        ))}
      </nav>
    </main>
  )
}
