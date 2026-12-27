import { Link, createFileRoute } from '@tanstack/react-router'
import { PROJECTS } from '@/content'
import { PERSON_ID, SITE_URL, breadcrumbs, ldScript, pageMeta, personSchema } from '@/lib/site'

const TITLE = 'AI projects by Kunal Madoliya: RAG apps, AI agents and more'
const DESCRIPTION = `${PROJECTS.length} apps built by Kunal Madoliya, an AI engineer in New Delhi: Joblessly, PolicyExtract, FillTheForm and more. See why each one exists and how it works.`

export const Route = createFileRoute('/work/')({
  head: () => ({
    ...pageMeta({ title: TITLE, description: DESCRIPTION, path: '/work' }),
    scripts: [
      ldScript({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            '@id': `${SITE_URL}/work#page`,
            url: `${SITE_URL}/work`,
            name: 'Projects',
            description: DESCRIPTION,
            inLanguage: 'en',
            author: { '@id': PERSON_ID },
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: PROJECTS.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: `${SITE_URL}/work/${p.slug}` })),
            },
          },
          breadcrumbs([{ name: 'Projects', path: '/work' }]),
          personSchema(),
        ],
      }),
    ],
  }),
  component: WorkPage,
})

function WorkPage() {
  return (
    <main id="main" className="blog wrap">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/" data-hover>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Projects</span>
      </nav>
      <header className="learn-head">
        <h1 className="blog-title">Projects</h1>
        <p className="notes-lede">Apps I’ve built, newest first. Open one to see why I made it and how it works.</p>
      </header>
      <ul className="projects">
        {PROJECTS.map((p) => (
          <li key={p.slug} className="project">
            <Link to="/work/$slug" params={{ slug: p.slug }} className="project-row" data-hover data-preview={p.preview} data-preview-label={p.demo ? 'Live app' : 'On GitHub'}>
              <span className="project-name">{p.name}</span>
              <span className="project-summary">{p.summary}</span>
              <span className="project-kind">{p.kind}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
