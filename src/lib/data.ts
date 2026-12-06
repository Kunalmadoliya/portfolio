import { createServerFn } from '@tanstack/react-start'
import { PROFILE } from '@/content'
import { cleanDevtoHtml } from '@/lib/devtoEmbeds'

// All third-party data is fetched on the server, cached in memory, and
// rendered into the HTML, so search engines and AI crawlers see it.

export type ArticleSummary = {
  id: number
  slug: string
  title: string
  description: string
  url: string
  cover: string | null
  publishedAt: string
  editedAt: string | null
  date: string
  readingMinutes: number
  reactions: number
  comments: number
  tags: string[]
}

export type Article = ArticleSummary & {
  html: string
  canonical: string
}

export type Stats = {
  github: { followers: number; following: number; repos: number; stars: number } | null
  devto: { articles: number; reactions: number; comments: number } | null
  fetchedAt: string
}

const cache = new Map<string, { at: number; value: unknown }>()

async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T
  try {
    const value = await load()
    cache.set(key, { at: Date.now(), value })
    return value
  } catch (err) {
    // Serve stale data rather than failing the page.
    if (hit) return hit.value as T
    throw err
  }
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'kunalmadoliya.me' },
  })
  if (!res.ok) throw new Error(`${url} returned ${res.status}`)
  return res.json() as Promise<T>
}

type DevtoArticle = {
  id: number
  slug: string
  title: string
  description: string
  url: string
  canonical_url: string
  cover_image: string | null
  social_image: string | null
  published_at: string
  edited_at: string | null
  readable_publish_date: string
  reading_time_minutes: number
  public_reactions_count: number
  comments_count: number
  tag_list: string[] | string
  body_html?: string
}

function toSummary(a: DevtoArticle): ArticleSummary {
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    description: a.description,
    url: a.url,
    cover: a.cover_image ?? a.social_image,
    publishedAt: a.published_at,
    editedAt: a.edited_at,
    date: new Date(a.published_at).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    readingMinutes: a.reading_time_minutes,
    reactions: a.public_reactions_count,
    comments: a.comments_count,
    tags: Array.isArray(a.tag_list)
      ? a.tag_list
      : a.tag_list.split(',').map((t) => t.trim()).filter(Boolean),
  }
}

export function loadArticles() {
  return cached('articles', 30 * 60_000, async () => {
    const list = await getJson<DevtoArticle[]>(
      `https://dev.to/api/articles?username=${PROFILE.devtoUser}&per_page=1000`,
    )
    return list
      .map(toSummary)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  })
}

export function loadArticle(slug: string) {
  return cached(`article:${slug}`, 60 * 60_000, async () => {
    const a = await getJson<DevtoArticle>(
      `https://dev.to/api/articles/${PROFILE.devtoUser}/${encodeURIComponent(slug)}`,
    )
    return {
      ...toSummary(a),
      html: cleanDevtoHtml(a.body_html ?? ''),
      canonical: a.canonical_url,
    } satisfies Article
  })
}

export function loadStats() {
  return cached('stats', 60 * 60_000, async (): Promise<Stats> => {
    const [user, repos, articles] = await Promise.allSettled([
      getJson<{ followers: number; following: number; public_repos: number }>(
        `https://api.github.com/users/${PROFILE.githubUser}`,
      ),
      getJson<{ stargazers_count: number; fork: boolean }[]>(
        `https://api.github.com/users/${PROFILE.githubUser}/repos?per_page=100`,
      ),
      loadArticles(),
    ])
    return {
      github:
        user.status === 'fulfilled'
          ? {
              followers: user.value.followers,
              following: user.value.following,
              repos: user.value.public_repos,
              stars:
                repos.status === 'fulfilled'
                  ? repos.value.filter((r) => !r.fork).reduce((n, r) => n + r.stargazers_count, 0)
                  : 0,
            }
          : null,
      devto:
        articles.status === 'fulfilled'
          ? {
              articles: articles.value.length,
              reactions: articles.value.reduce((n, a) => n + a.reactions, 0),
              comments: articles.value.reduce((n, a) => n + a.comments, 0),
            }
          : null,
      fetchedAt: new Date().toISOString(),
    }
  })
}

export const getHomeData = createServerFn({ method: 'GET' }).handler(async () => {
  const [articles, stats] = await Promise.all([
    loadArticles().catch(() => [] as ArticleSummary[]),
    loadStats().catch(
      (): Stats => ({ github: null, devto: null, fetchedAt: new Date().toISOString() }),
    ),
  ])
  return { articles, stats }
})

export const getBlogData = createServerFn({ method: 'GET' }).handler(async () => {
  const [articles, stats] = await Promise.all([
    loadArticles(),
    loadStats().catch(
      (): Stats => ({ github: null, devto: null, fetchedAt: new Date().toISOString() }),
    ),
  ])
  return { articles, stats }
})

export const getArticle = createServerFn({ method: 'GET' })
  .validator((slug: string) => {
    if (typeof slug !== 'string' || !/^[a-z0-9-]{1,200}$/i.test(slug)) throw new Error('Bad slug')
    return slug
  })
  .handler(async ({ data: slug }) => {
    const [article, all] = await Promise.all([loadArticle(slug), loadArticles()])
    const more = all.filter((a) => a.slug !== slug).slice(0, 3)
    return { article, more }
  })
