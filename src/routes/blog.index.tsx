import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AuthorCard } from '@/components/blog/AuthorCard'
import { getBlogData, type ArticleSummary } from '@/lib/data'
import { PERSON_ID, SITE_URL, absolute, pageMeta, personSchema, ldScript } from '@/lib/site'
import { cue } from '@/lib/feedback'

const PER_PAGE = 9

type BlogSearch = { page?: number; q?: string; tag?: string }

export const Route = createFileRoute('/blog/')({
  validateSearch: (s: Record<string, unknown>): BlogSearch => {
    const page = Number(s.page)
    return {
      page: Number.isInteger(page) && page > 1 ? page : undefined,
      q: typeof s.q === 'string' && s.q.trim() ? s.q.slice(0, 80) : undefined,
      tag: typeof s.tag === 'string' && /^[a-z0-9]{1,40}$/.test(s.tag) ? s.tag : undefined,
    }
  },
  loader: () => getBlogData(),
  staleTime: 5 * 60_000,
  head: ({ loaderData, match }) => {
    const search = match.search as BlogSearch
    const page = search.page ?? 1
    const total = loaderData?.articles.length ?? 0
    const filtered = !!(search.q || search.tag)
    const title =
      page > 1
        ? `Blog, page ${page} | Kunal Madoliya on AI, RAG and web development`
        : 'Blog | Kunal Madoliya on AI, RAG and web development'
    const description = `${total} articles by Kunal Madoliya, an AI engineer, on building with AI: RAG, AI agents, LLMs, JavaScript and the web. Written in plain English.`
    const base = pageMeta({ title, description, path: page > 1 ? `/blog?page=${page}` : '/blog' })
    const items = (loaderData?.articles ?? []).slice((page - 1) * PER_PAGE, page * PER_PAGE)
    const pages = Math.max(1, Math.ceil(total / PER_PAGE))

    return {
      scripts: [
        ldScript({
            '@context': 'https://schema.org',
            '@graph': [
              {
                '@type': 'Blog',
                '@id': `${SITE_URL}/blog#blog`,
                url: `${SITE_URL}/blog`,
                name: 'Kunal Madoliya’s blog',
                description,
                inLanguage: 'en',
                author: { '@id': PERSON_ID },
                publisher: { '@id': PERSON_ID },
                blogPost: items.map((a) => ({
                  '@type': 'BlogPosting',
                  headline: a.title,
                  description: a.description,
                  url: `${SITE_URL}/blog/${a.slug}`,
                  datePublished: a.publishedAt,
                  ...(a.cover ? { image: a.cover } : {}),
                  author: { '@id': PERSON_ID },
                })),
              },
              {
                '@type': 'BreadcrumbList',
                itemListElement: [
                  { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
                  { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
                ],
              },
              personSchema(),
            ],
          }),
      ],
      meta: [
        ...base.meta,
        ...(filtered ? [{ name: 'robots', content: 'noindex, follow' }] : []),
      ],
      links: [
        ...base.links,
        ...(page > 1
          ? [{ rel: 'prev', href: absolute(page === 2 ? '/blog' : `/blog?page=${page - 1}`) }]
          : []),
        ...(page < pages ? [{ rel: 'next', href: absolute(`/blog?page=${page + 1}`) }] : []),
      ],
    }
  },
  component: BlogPage,
})

function topTags(articles: ArticleSummary[], n: number) {
  const counts = new Map<string, number>()
  for (const a of articles) for (const t of a.tags) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([t]) => t)
}

function BlogPage() {
  const { articles, stats } = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/blog/' })
  const reduce = useReducedMotion()
  const listRef = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState(search.q ?? '')

  useEffect(() => setQuery(search.q ?? ''), [search.q])

  // Debounced search into the URL, so results are shareable.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const q = query.trim() || undefined
      if (q === search.q) return
      navigate({ search: (s: BlogSearch) => ({ ...s, q, page: undefined }), replace: true, resetScroll: false })
    }, 220)
    return () => window.clearTimeout(t)
  }, [query, search.q, navigate])

  const tags = useMemo(() => topTags(articles, 8), [articles])

  const filtered = useMemo(() => {
    const q = search.q?.toLowerCase()
    return articles.filter(
      (a) =>
        (!search.tag || a.tags.includes(search.tag)) &&
        (!q ||
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.tags.some((t) => t.includes(q))),
    )
  }, [articles, search.q, search.tag])

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const page = Math.min(search.page ?? 1, pages)
  const items = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const key = `${page}|${search.q ?? ''}|${search.tag ?? ''}`

  const goTo = (p: number) => {
    cue('press')
    navigate({ search: (s: BlogSearch) => ({ ...s, page: p > 1 ? p : undefined }), resetScroll: false })
    listRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <main id="main" className="blog wrap">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/" data-hover>
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Blog</span>
      </nav>

      <header className="blog-head">
        <AuthorCard stats={stats} />
        <h1 className="blog-title">Writing about building with AI, in plain English</h1>
      </header>

      <div className="blog-tools" ref={listRef}>
        <label className="search">
          <span className="sr-only">Search articles</span>
          <svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18">
            <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M13 13l4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            placeholder={`Search ${articles.length} articles`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div className="tags" role="group" aria-label="Filter by topic">
          <Link
            to="/blog"
            search={(s: BlogSearch) => ({ ...s, tag: undefined, page: undefined })}
            className="tag"
            aria-pressed={!search.tag}
            resetScroll={false}
            data-hover
          >
            All
          </Link>
          {tags.map((t) => (
            <Link
              key={t}
              to="/blog"
              search={(s: BlogSearch) => ({ ...s, tag: search.tag === t ? undefined : t, page: undefined })}
              className="tag"
              aria-pressed={search.tag === t}
              resetScroll={false}
              data-hover
            >
              #{t}
            </Link>
          ))}
        </div>
      </div>

      <p className="result-count" aria-live="polite">
        {filtered.length === articles.length
          ? `${articles.length} articles, newest first`
          : `${filtered.length} of ${articles.length} articles match`}
      </p>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={key}
          className="index"
          initial="hidden"
          animate="show"
          exit="exit"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: reduce ? 0 : 0.04 } },
            exit: { opacity: 0, transition: { duration: 0.12 } },
          }}
        >
          {groupByMonth(items).map((g) => (
            <section key={g.label} className="month" aria-label={g.label}>
              <motion.h2
                className="month-label"
                variants={{
                  hidden: { opacity: 0 },
                  show: { opacity: 1, transition: { duration: 0.3 } },
                }}
              >
                {g.label}
              </motion.h2>
              <ol className="entries">
                {g.items.map((a) => (
                  <motion.li
                    key={a.id}
                    variants={{
                      hidden: reduce ? { opacity: 0 } : { opacity: 0, x: -10, filter: 'blur(3px)' },
                      show: {
                        opacity: 1,
                        x: 0,
                        filter: 'blur(0px)',
                        transition: { duration: 0.32, ease: [0.2, 0.7, 0.2, 1] },
                      },
                    }}
                  >
                    <Entry article={a} />
                  </motion.li>
                ))}
              </ol>
            </section>
          ))}
        </motion.div>
      </AnimatePresence>

      {items.length === 0 && (
        <div className="empty">
          <p>No articles match “{search.q ?? search.tag}”. Try a shorter word, or clear the filters.</p>
          <Link to="/blog" className="btn" data-hover>
            Clear filters
          </Link>
        </div>
      )}

      {pages > 1 && (
        <nav className="pager" aria-label="Pages">
          {page > 1 ? (
            <Link
              to="/blog"
              search={(s: BlogSearch) => ({ ...s, page: page - 1 > 1 ? page - 1 : undefined })}
              className="btn"
              rel="prev"
              resetScroll={false}
              onClick={(e) => {
                e.preventDefault()
                goTo(page - 1)
              }}
              data-cue="none"
              data-hover
            >
              Newer
            </Link>
          ) : (
            <span className="btn is-disabled" aria-hidden="true">
              Newer
            </span>
          )}
          <ol className="pages">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <li key={p}>
                <Link
                  to="/blog"
                  search={(s: BlogSearch) => ({ ...s, page: p > 1 ? p : undefined })}
                  className="page"
                  aria-current={p === page ? 'page' : undefined}
                  aria-label={`Page ${p}`}
                  resetScroll={false}
                  onClick={(e) => {
                    e.preventDefault()
                    goTo(p)
                  }}
                  data-cue="none"
                  data-hover
                >
                  {p}
                  {p === page && <motion.span layoutId="page-dot" className="page-dot" aria-hidden="true" />}
                </Link>
              </li>
            ))}
          </ol>
          {page < pages ? (
            <Link
              to="/blog"
              search={(s: BlogSearch) => ({ ...s, page: page + 1 })}
              className="btn"
              rel="next"
              resetScroll={false}
              onClick={(e) => {
                e.preventDefault()
                goTo(page + 1)
              }}
              data-cue="none"
              data-hover
            >
              Older
            </Link>
          ) : (
            <span className="btn is-disabled" aria-hidden="true">
              Older
            </span>
          )}
        </nav>
      )}
    </main>
  )
}

function groupByMonth(items: ArticleSummary[]) {
  const groups: { label: string; items: ArticleSummary[] }[] = []
  for (const a of items) {
    const label = new Date(a.publishedAt).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    const last = groups[groups.length - 1]
    if (last && last.label === label) last.items.push(a)
    else groups.push({ label, items: [a] })
  }
  return groups
}

function Entry({ article: a }: { article: ArticleSummary }) {
  const day = new Date(a.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: a.slug }}
      className="entry"
      data-hover
      data-preview={a.cover ?? undefined}
      data-preview-label={`${a.reactions} reactions`}
    >
      <span className="entry-when">
        <time dateTime={a.publishedAt}>{day}</time>
        <span>{a.readingMinutes} min read</span>
      </span>
      <span className="entry-main">
        <span className="entry-title">{a.title}</span>
        <span className="entry-desc">{a.description}</span>
        <span className="entry-tags">
          {a.tags.slice(0, 3).map((t) => (
            <span key={t}>#{t}</span>
          ))}
        </span>
      </span>
      {a.cover && (
        <span className="entry-thumb" aria-hidden="true">
          <img src={a.cover} alt="" loading="lazy" decoding="async" width={1000} height={420} />
        </span>
      )}
    </Link>
  )
}
