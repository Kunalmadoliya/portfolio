import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { PROJECTS } from '@/content'
import { SITE_URL, absolute, appSchema, breadcrumbs, ldScript, pageMeta, personSchema } from '@/lib/site'

const find = (slug: string) => PROJECTS.find((p) => p.slug === slug)

export const Route = createFileRoute('/work/$slug')({
  loader: ({ params }) => {
    if (!find(params.slug)) throw notFound()
  },
  head: ({ params }) => {
    const p = find(params.slug)
    if (!p) return { meta: [{ title: 'Project not found | Kunal Madoliya' }, { name: 'robots', content: 'noindex' }] }
    const path = `/work/${p.slug}`
    return {
      ...pageMeta({ title: `${p.name}: ${p.kind} by Kunal Madoliya`, description: `${p.summary} See why I built ${p.name} and how it works, step by step.`, path }),
      scripts: [
        ldScript({
          '@context': 'https://schema.org',
          '@graph': [
            { ...appSchema(p), '@id': `${SITE_URL}${path}#app`, mainEntityOfPage: `${SITE_URL}${path}`, image: absolute(p.preview), featureList: p.results },
            breadcrumbs([
              { name: 'Projects', path: '/work' },
              { name: p.name, path },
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
        <h1 className="blog-title">That project isn’t here</h1>
        <p>The link may be old or mistyped.</p>
        <Link to="/work" className="btn btn-solid">
          See all projects
        </Link>
      </div>
    </main>
  ),
  component: ProjectPage,
})

function ProjectPage() {
  const { slug } = Route.useParams()
  const at = PROJECTS.findIndex((p) => p.slug === slug)
  const p = PROJECTS[at]
  const next = PROJECTS[(at + 1) % PROJECTS.length]

  return (
    <main id="main" className="blog wrap">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/" data-hover>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/work" data-hover>
          Projects
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="crumb-current">
          {p.name}
        </span>
      </nav>

      <header className="app-head">
        <div>
          <h1 className="blog-title">{p.name}</h1>
          <p className="notes-lede">{p.summary}</p>
          <div className="panel-links">
            {p.demo && (
              <a className="btn btn-solid" href={p.demo} target="_blank" rel="noopener noreferrer" data-hover>
                Open live app
              </a>
            )}
            {p.code && (
              <a className="btn" href={p.code} target="_blank" rel="noopener noreferrer" data-hover>
                Read the code
              </a>
            )}
          </div>
        </div>
        <img className="app-shot" src={p.preview} alt={p.demo ? `${p.name} home page` : `${p.name} on GitHub`} width={800} height={500} fetchPriority="high" />
      </header>

      <section className="app-part" aria-labelledby="why">
        <h2 id="why">Why I built it</h2>
        <p>{p.why}</p>
      </section>
      <section className="app-part" aria-labelledby="how">
        <h2 id="how">How it works</h2>
        <ol className="app-steps">
          {p.pipeline.map((s) => (
            <li key={s.name}>
              <b>{s.name}</b>
              <span>{s.detail}</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="app-part" aria-labelledby="know">
        <h2 id="know">Good to know</h2>
        <ul className="built">
          {p.results.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </section>

      <p className="app-next">
        Next project:{' '}
        <Link to="/work/$slug" params={{ slug: next.slug }} data-hover>
          {next.name}
        </Link>
      </p>
    </main>
  )
}
