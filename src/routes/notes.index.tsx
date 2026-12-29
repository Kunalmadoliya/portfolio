import { Link, createFileRoute } from '@tanstack/react-router'
import { formatViews } from '@/lib/views'
import { getNoteViews } from '@/lib/views.functions'
import { NOTES_FOLDER, NOTE_TOPICS } from '@/notes'
import { PERSON_ID, SITE_URL, ldScript, pageMeta, personSchema } from '@/lib/site'

const TITLE = 'Notes on GenAI, RAG, System Design and More | Kunal Madoliya'
const DESCRIPTION =
  'Free handwritten notes in plain English: generative AI and RAG, system design, Docker, JavaScript, HTML interview questions, SQL and DSA.'

export const Route = createFileRoute('/notes/')({
  loader: async () => ({ views: await getNoteViews().catch((): Record<string, number | null> => ({})) }),
  staleTime: 5 * 60_000,
  head: () => {
    const base = pageMeta({ title: TITLE, description: DESCRIPTION, path: '/notes' })
    return {
      meta: [
        ...base.meta,
        {
          name: 'keywords',
          content:
            'Kunal Madoliya notes, GenAI notes, RAG notes, system design notes, Docker notes, JavaScript notes, HTML interview questions, SQL notes, DSA notes',
        },
      ],
      links: base.links,
      scripts: [
        ldScript({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              '@id': `${SITE_URL}/notes#page`,
              url: `${SITE_URL}/notes`,
              name: 'What I learned in 2026',
              description: DESCRIPTION,
              inLanguage: 'en',
              author: { '@id': PERSON_ID },
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: NOTE_TOPICS.map((t, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  item: {
                    '@type': 'LearningResource',
                    name: `${t.name} notes`,
                    description: t.summary,
                    url: `${SITE_URL}/notes/${t.slug}`,
                    sameAs: t.href,
                    dateCreated: t.started,
                    learningResourceType: 'Handwritten notes',
                    teaches: t.covered,
                    author: { '@id': PERSON_ID },
                  },
                })),
              },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
                { '@type': 'ListItem', position: 2, name: 'Notes', item: `${SITE_URL}/notes` },
              ],
            },
            personSchema(),
          ],
        }),
      ],
    }
  },
  component: NotesPage,
})

function NotesPage() {
  const { views } = Route.useLoaderData()
  return (
    <main id="main" className="blog wrap">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/" data-hover>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="crumb-current">
          Notes
        </span>
      </nav>

      <header className="notes-head">
        <h1 className="blog-title">What I learned in 2026</h1>
        <p className="notes-lede">
          Everything I studied this year, newest first. I take notes by hand, and every page is free to read.
        </p>
        <div className="notes-actions">
          <a className="btn btn-solid" href={NOTES_FOLDER} target="_blank" rel="noopener noreferrer" data-hover>
            Open all notes on Google Drive
          </a>
        </div>
        <nav aria-label="Topics" className="notes-jump">
          {NOTE_TOPICS.map((t) => (
            <Link key={t.slug} to="/notes/$topic" params={{ topic: t.slug }} className="tag" data-hover>
              {t.name} notes
            </Link>
          ))}
        </nav>
      </header>

      <ol className="topics">
        {NOTE_TOPICS.map((t) => {
          const seen = views[t.slug] ?? null
          return (
          <li key={t.slug} id={t.slug} className="topic">
            <div className="topic-when">
              <span>{t.when}</span>
              <span>{t.size}</span>
              {seen !== null && <span>{formatViews(seen)}</span>}
            </div>
            <div className="topic-main">
              <h2 className="topic-name">
                <Link to="/notes/$topic" params={{ topic: t.slug }} data-hover>
                  {t.name} notes
                </Link>
              </h2>
              <p className="topic-summary">{t.summary}</p>
              <ul className="topic-covered" aria-label={`What my ${t.name} notes cover`}>
                {t.covered.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <a
                className="topic-link"
                href={t.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Read my handwritten ${t.name} notes on Google Drive`}
                data-hover
              >
                Read the handwritten pages
              </a>
            </div>
          </li>
          )
        })}
      </ol>
    </main>
  )
}
