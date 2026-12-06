import { Link, createFileRoute } from '@tanstack/react-router'
import { NOTES_FOLDER, NOTE_TOPICS } from '@/notes'
import { PERSON_ID, SITE_URL, ldScript, pageMeta, personSchema } from '@/lib/site'

const TITLE = 'Notes: what I learned in 2026 | Kunal Madoliya'
const DESCRIPTION =
  'My handwritten notes from 2026, summarised in plain English: generative AI and RAG, system design, Docker, JavaScript, HTML, SQL and data structures.'

export const Route = createFileRoute('/notes')({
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
                    url: t.href,
                    dateCreated: t.started,
                    learningResourceType: 'Handwritten notes',
                    teaches: t.groups.flatMap((g) => g.points).slice(0, 8),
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
          I take notes by hand. This is everything I studied this year, newest first, with a short summary of each
          topic. Seven topics and over 150 pages, all photographed and free to read.
        </p>
        <div className="notes-actions">
          <a className="btn btn-solid" href={NOTES_FOLDER} target="_blank" rel="noopener noreferrer" data-hover>
            Open all notes on Google Drive
          </a>
        </div>
        <nav aria-label="Topics" className="notes-jump">
          {NOTE_TOPICS.map((t) => (
            <a key={t.slug} href={`#${t.slug}`} className="tag" data-hover>
              {t.name}
            </a>
          ))}
        </nav>
      </header>

      <ol className="topics">
        {NOTE_TOPICS.map((t) => (
          <li key={t.slug} id={t.slug} className="topic">
            <div className="topic-when">
              <span>{t.when}</span>
              <span>{t.size}</span>
            </div>
            <div className="topic-main">
              <h2 className="topic-name">{t.name}</h2>
              <p className="topic-summary">{t.summary}</p>
              <div className={`topic-groups${t.groups.length > 1 ? ' is-multi' : ''}`}>
                {t.groups.map((g) => (
                  <section key={g.title} className="topic-group">
                    <h3>{g.title}</h3>
                    <ul>
                      {g.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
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
        ))}
      </ol>
    </main>
  )
}
