import { and, desc, eq } from 'drizzle-orm'
import { PROFILE } from '@/content'
import { getDb, hasDb } from '@/db/client.server'
import { posts } from '@/db/schema'
import { readingMinutes } from '@/lib/blocks'
import { SITE_URL } from '@/lib/site'
import { renderBody } from '@/lib/markdown'
import type { Article, ArticleSummary, Stats } from '@/lib/data'
import { cleanDevtoHtml } from '@/lib/devtoEmbeds'

const cache = new Map<string, { at: number; value: unknown }>()

async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T
  try {
    const value = await load()
    cache.set(key, { at: Date.now(), value })
    return value
  } catch (err) {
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
    source: 'devto',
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

type OwnRow = Omit<typeof posts.$inferSelect, 'status' | 'createdAt'>

function fromOwn(p: OwnRow): ArticleSummary {
  const publishedAt = (p.publishedAt ?? p.updatedAt).toISOString()
  const edited = p.updatedAt.getTime() - Date.parse(publishedAt) > 60_000
  return {
    id: p.id,
    source: 'site',
    slug: p.slug,
    title: p.title,
    description: p.description,
    url: `${SITE_URL}/blog/${p.slug}`,
    cover: p.cover,
    publishedAt,
    editedAt: edited ? p.updatedAt.toISOString() : null,
    date: new Date(publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }),
    readingMinutes: readingMinutes(p.body),
    reactions: null,
    comments: 0,
    tags: p.tags,
  }
}

async function loadOwnPosts() {
  if (!hasDb()) return []
  const db = await getDb()
  const rows = await db.select().from(posts).where(eq(posts.status, 'published')).orderBy(desc(posts.publishedAt))
  return rows.map(fromOwn)
}

export async function loadOwnPost(slug: string): Promise<Article | null> {
  if (!hasDb()) return null
  const db = await getDb()
  const row = (
    await db
      .select()
      .from(posts)
      .where(and(eq(posts.slug, slug), eq(posts.status, 'published')))
  ).at(0)
  if (!row) return null
  const summary = fromOwn(row)
  return { ...summary, segments: renderBody(row.body).segments, canonical: summary.url }
}

export async function loadAllArticles() {
  const [own, devto] = await Promise.allSettled([loadOwnPosts(), loadArticles()])
  if (own.status === 'rejected') console.error('Own posts could not be loaded', own.reason)
  if (devto.status === 'rejected' && (own.status === 'rejected' || !own.value.length)) throw devto.reason
  const mine = own.status === 'fulfilled' ? own.value : []
  const rest = devto.status === 'fulfilled' ? devto.value : []
  const taken = new Set(mine.flatMap((p) => [p.slug, p.url]))
  return [...mine, ...rest.filter((a) => !taken.has(a.slug) && !taken.has(a.canonical))]
    .map(({ canonical: _, ...a }: ArticleSummary & { canonical?: string }): ArticleSummary => a)
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
}

export function loadArticles() {
  return cached('articles', 30 * 60_000, async () => {
    const list = await getJson<DevtoArticle[]>(
      `https://dev.to/api/articles?username=${PROFILE.devtoUser}&per_page=1000`,
    )
    return list
      .map((a) => ({ ...toSummary(a), canonical: a.canonical_url }))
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
      segments: [{ type: 'html', html: cleanDevtoHtml(a.body_html ?? '') }],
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
              reactions: articles.value.reduce((n, a) => n + (a.reactions ?? 0), 0),
              comments: articles.value.reduce((n, a) => n + a.comments, 0),
            }
          : null,
      fetchedAt: new Date().toISOString(),
    }
  })
}
