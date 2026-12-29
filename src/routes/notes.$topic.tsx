import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { getBlogData } from '@/lib/data'
import { NOTE_TOPICS, articleMatchesTopic, topicBySlug } from '@/notes'
import { useReadView } from '@/components/useReadView'
import { formatViews, notesPage } from '@/lib/views'
import { getNoteViews } from '@/lib/views.functions'
import { ShareLinks } from '@/components/site/ShareLinks'
import { PERSON_ID, SITE_URL, ldScript, pageMeta, personSchema } from '@/lib/site'

export const Route = createFileRoute('/notes/$topic')({
  loader: async ({ params }) => {
    const topic = topicBySlug(params.topic)
    if (!topic) throw notFound()
    const [{ articles }, views] = await Promise.all([
      getBlogData().catch(() => ({ articles: [] as never[] })),
      getNoteViews().catch((): Record<string, number | null> => ({})),
    ])
    const related = articles.filter((a) => articleMatchesTopic(a.tags, topic.slug)).slice(0, 4)
    return { slug: topic.slug, related, views: views[topic.slug] ?? null }
  },
  staleTime: 10 * 60_000,
  head: ({ params }) => {
    const t = topicBySlug(params.topic)
    if (!t) return { meta: [{ title: 'Notes not found | Kunal Madoliya' }, { name: 'robots', content: 'noindex' }] }
    const path = `/notes/${t.slug}`
    const base = pageMeta({ title: t.seo.title, description: t.seo.description, path })
    return {
      meta: [...base.meta, { name: 'keywords', content: [...t.seo.keywords, 'Kunal Madoliya'].join(', ') }],
      links: base.links,
      scripts: [
        ldScript({
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'LearningResource',
              '@id': `${SITE_URL}${path}#notes`,
              name: t.seo.title,
              headline: t.seo.title,
              description: t.seo.description,
              url: `${SITE_URL}${path}`,
              inLanguage: 'en',
              isAccessibleForFree: true,
              learningResourceType: 'Handwritten notes',
              educationalLevel: 'Beginner',
              dateCreated: t.started,
              teaches: t.covered,
              keywords: t.seo.keywords.join(', '),
              author: { '@id': PERSON_ID },
              isPartOf: { '@id': `${SITE_URL}/notes#page` },
              sameAs: t.href,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
                { '@type': 'ListItem', position: 2, name: 'Notes', item: `${SITE_URL}/notes` },
                { '@type': 'ListItem', position: 3, name: t.name, item: `${SITE_URL}${path}` },
              ],
            },
            personSchema(),
          ],
        }),
      ],
    }
  },
  notFoundComponent: () => (
    <main id="main" className="blog wrap">
      <div className="empty not-found">
        <h1 className="blog-title">Those notes aren’t here</h1>
        <p>Every topic is listed on the notes page.</p>
        <Link to="/notes" className="btn btn-solid">
          See all notes
        </Link>
      </div>
    </main>
  ),
  component: TopicPage,
})

function TopicPage() {
  const { slug, related, views } = Route.useLoaderData()
  useReadView(notesPage(slug))
  const t = topicBySlug(slug)!
  const i = NOTE_TOPICS.findIndex((x) => x.slug === slug)
  const others = NOTE_TOPICS.filter((x) => x.slug !== slug)

  return (
    <main id="main" className="blog wrap">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/" data-hover>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/notes" data-hover>
          Notes
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="crumb-current">
          {t.name}
        </span>
      </nav>

      <article className="topic-page">
        <p className="topic-when topic-when-inline">
          <span>{t.when}</span>
          <span>{t.size}</span>
          <span>Handwritten</span>
          {views !== null && <span>{formatViews(views)}</span>}
        </p>
        <h1 className="post-h1">{t.name} notes</h1>
        <p className="post-lead">{t.seo.intro}</p>

        <h2 className="sub-title topic-sub">What the notes cover</h2>
        <ul className="topic-covered">
          {t.covered.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>

        <div className="notes-actions">
          <a className="btn btn-solid" href={t.href} target="_blank" rel="noopener noreferrer" data-hover>
            Read the handwritten pages
          </a>
        </div>

        <ShareLinks label="Share these notes" text={`${t.name} notes, free and in plain English`} />

        {related.length > 0 && (
          <section className="more-posts topic-related" aria-labelledby="related-title">
            <h2 id="related-title" className="sub-title">
              Articles I wrote on this
            </h2>
            <ul>
              {related.map((a) => (
                <li key={a.id} className="article">
                  <Link
                    to="/blog/$slug"
                    params={{ slug: a.slug }}
                    className="article-link"
                    data-hover
                    data-preview={a.cover ?? undefined}
                  >
                    <span className="article-title">{a.title}</span>
                  </Link>
                  <span className="article-meta">
                      {a.date}, {a.readingMinutes} min read
                      {a.views !== null && `, ${formatViews(a.views)}`}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav className="topic-others" aria-label="Other notes">
          <h2 className="sub-title">More of my notes</h2>
          <ul className="notes-jump">
            {others.map((o) => (
              <li key={o.slug}>
                <Link to="/notes/$topic" params={{ topic: o.slug }} className="tag" data-hover>
                  {o.name}
                </Link>
              </li>
            ))}
          </ul>
          {i >= 0 && (
            <Link to="/notes" className="topic-link">
              All notes
            </Link>
          )}
        </nav>
      </article>
    </main>
  )
}
