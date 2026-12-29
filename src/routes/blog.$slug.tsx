import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { m, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { useRef } from 'react'
import { AuthorCard } from '@/components/blog/AuthorCard'
import { Highlighter } from '@/components/blog/Highlighter'
import { PostBody } from '@/components/blog/PostBody'
import { getArticle } from '@/lib/data'
import { PROFILE } from '@/content'
import { notesForTags } from '@/notes'
import { ShareLinks } from '@/components/site/ShareLinks'
import { useReadView } from '@/components/useReadView'
import { coverSet } from '@/lib/utils'
import { blogPage, formatViews } from '@/lib/views'
import { PERSON_ID, SITE_URL, absolute, pageMeta, personSchema, ldScript } from '@/lib/site'

const HERO_SIZES = '(max-width: 820px) 92vw, 48rem'

export const Route = createFileRoute('/blog/$slug')({
  loader: async ({ params }) => {
    const found = await getArticle({ data: params.slug })
    if (!found) throw notFound()
    return found
  },
  staleTime: 10 * 60_000,
  head: ({ loaderData, params }) => {
    if (!loaderData) return { meta: [{ title: 'Article not found | Kunal Madoliya' }, { name: 'robots', content: 'noindex' }] }
    const a = loaderData.article
    const path = `/blog/${params.slug}`
    const base = pageMeta({
      title: `${a.title} | Kunal Madoliya`.length <= 62 ? `${a.title} | Kunal Madoliya` : a.title,
      description: a.description,
      path,
      image: a.cover ? absolute(a.cover) : undefined,
      type: 'article',
    })
    return {
      scripts: [
        ldScript({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'BlogPosting',
                '@id': `${SITE_URL}${path}#article`,
                headline: a.title,
                description: a.description,
                url: `${SITE_URL}${path}`,
                mainEntityOfPage: `${SITE_URL}${path}`,
                datePublished: a.publishedAt,
                dateModified: a.editedAt ?? a.publishedAt,
                ...(a.cover ? { image: [absolute(a.cover)] } : {}),
                keywords: a.tags.join(', '),
                timeRequired: `PT${a.readingMinutes}M`,
                inLanguage: 'en',
                author: { '@id': PERSON_ID },
                publisher: { '@id': PERSON_ID },
                isPartOf: { '@id': `${SITE_URL}/blog#blog` },
                ...(a.source === 'devto'
                  ? {
                      sameAs: a.url,
                      interactionStatistic: {
                        '@type': 'InteractionCounter',
                        interactionType: 'https://schema.org/LikeAction',
                        userInteractionCount: a.reactions,
                      },
                    }
                  : {}),
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
                  { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
                  { '@type': 'ListItem', position: 3, name: a.title, item: `${SITE_URL}${path}` },
                ],
              },
              personSchema(),
            ],
          }),
      ],
      meta: [
        ...base.meta,
        { property: 'article:published_time', content: a.publishedAt },
        ...(a.editedAt ? [{ property: 'article:modified_time', content: a.editedAt }] : []),
        { property: 'article:author', content: SITE_URL },
        ...a.tags.map((t) => ({ property: 'article:tag', content: t })),
        { name: 'keywords', content: [...a.tags, 'Kunal Madoliya', 'AI engineer'].join(', ') },
      ],
      links: base.links,
    }
  },
  notFoundComponent: () => (
    <main id="main" className="blog wrap">
      <div className="empty">
        <h1 className="blog-title">That article isn’t here</h1>
        <p>It may have been renamed. Every article is listed on the blog page.</p>
        <Link to="/blog" className="btn" data-hover>
          See all articles
        </Link>
      </div>
    </main>
  ),
  component: ArticlePage,
})

function ArticlePage() {
  const { article: a, more } = Route.useLoaderData()
  const quizSize = a.segments.filter((s) => s.type === 'quiz').length
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })
  const proseRef = useRef<HTMLDivElement>(null)
  useReadView(blogPage(a.slug))

  return (
    <main id="main" className="blog wrap">
      {!reduce && <m.div className="read-progress" style={{ scaleX: progress }} aria-hidden="true" />}

      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/" data-hover>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/blog" data-hover>
          Blog
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="crumb-current">
          {a.title}
        </span>
      </nav>

      <article className="post-page">
        <header className="post-header">
          <h1 className="post-h1">{a.title}</h1>
          {a.description && !/(\.\.\.|…)$/.test(a.description.trim()) && (
            <p className="post-lead">{a.description}</p>
          )}
          <div className="byline">
            <img src={PROFILE.avatarHero} alt="" width={96} height={96} />
            <p>
              <Link to="/" data-hover>
                Kunal Madoliya
              </Link>
              <span>
                <time dateTime={a.publishedAt}>{a.date}</time>, {a.readingMinutes} min read
                {a.reactions !== null && `, ${a.reactions} reactions`}
                {a.views !== null && `, ${formatViews(a.views)}`}
              </span>
            </p>
            {quizSize > 0 && (
              <a href="#quiz" className="byline-quiz" data-hover>
                {quizSize === 1 ? 'Quiz at the end' : `${quizSize}-question quiz at the end`}
              </a>
            )}
          </div>
        </header>

        {a.cover && (
          <img className="post-hero" src={a.cover} srcSet={coverSet(a.cover)} sizes={HERO_SIZES} alt="" width={1000} height={420} fetchPriority="high" />
        )}

        <PostBody key={a.slug} postId={String(a.id)} segments={a.segments} title={a.title} url={`${SITE_URL}/blog/${a.slug}`} proseRef={proseRef} />

        <ul className="post-tags" aria-label="Topics">
          {a.tags.map((t) => (
            <li key={t}>
              <Link to="/blog" search={{ tag: t }} className="tag" data-hover>
                #{t}
              </Link>
            </li>
          ))}
        </ul>

        {notesForTags(a.tags).length > 0 && (
          <aside className="post-notes" aria-label="Related notes">
            <p>
              From my notes:{' '}
              {notesForTags(a.tags).map((t, i) => (
                <span key={t.slug}>
                  {i > 0 && ' and '}
                  <Link to="/notes/$topic" params={{ topic: t.slug }} data-hover>
                    {t.name} notes
                  </Link>
                </span>
              ))}
              , summarised in plain English.
            </p>
          </aside>
        )}

        <ShareLinks label="Share this article" text={a.title} />

        <footer className="post-end">
          {a.source === 'devto' ? (
            <>
              <p>First published on dev.to, where you can react and leave a comment.</p>
              <a className="btn btn-solid" href={a.url} target="_blank" rel="noopener noreferrer" data-hover>
                Discuss on dev.to
              </a>
            </>
          ) : (
            <>
              <p>Spotted a mistake, or want to talk about it?</p>
              <a className="btn btn-solid" href={PROFILE.x} target="_blank" rel="noopener noreferrer" data-hover>
                Message me on X
              </a>
            </>
          )}
        </footer>

        <AuthorCard />
      </article>

      <Highlighter key={a.slug} slug={a.slug} title={a.title} url={`${SITE_URL}/blog/${a.slug}`} proseRef={proseRef} />

      {more.length > 0 && (
        <section className="more-posts" aria-labelledby="more-title">
          <h2 id="more-title" className="sub-title">
            Keep reading
          </h2>
          <ul>
            {more.map((m) => (
              <li key={m.id} className="article">
                <Link
                  to="/blog/$slug"
                  params={{ slug: m.slug }}
                  className="article-link"
                  data-hover
                  data-preview={m.cover ?? undefined}
                >
                  <span className="article-title">{m.title}</span>
                </Link>
                <span className="article-meta">
                    {m.date}, {m.readingMinutes} min read
                    {m.views !== null && `, ${formatViews(m.views)}`}
                </span>
              </li>
            ))}
          </ul>
          <Link to="/blog" className="btn" data-hover>
            All articles
          </Link>
        </section>
      )}
    </main>
  )
}
