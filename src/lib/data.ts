import { createServerFn } from '@tanstack/react-start'
import { loadAllArticles, loadArticle, loadOwnPost, loadStats } from '@/lib/articles.server'
import type { Segment } from '@/lib/markdown'

export type ArticleSummary = {
  id: number | string
  source: 'site' | 'devto'
  slug: string
  title: string
  description: string
  url: string
  cover: string | null
  publishedAt: string
  editedAt: string | null
  date: string
  readingMinutes: number
  reactions: number | null
  comments: number
  views: number | null
  tags: string[]
}

export type Article = ArticleSummary & {
  segments: Segment[]
  canonical: string
}

export type Stats = {
  github: { followers: number; following: number; repos: number; stars: number } | null
  devto: { articles: number; reactions: number; comments: number } | null
  fetchedAt: string
}

export const getHomeData = createServerFn({ method: 'GET' }).handler(async () => {
  const [articles, stats] = await Promise.all([
    loadAllArticles().catch(() => [] as ArticleSummary[]),
    loadStats().catch(
      (): Stats => ({ github: null, devto: null, fetchedAt: new Date().toISOString() }),
    ),
  ])
  return { articles, stats }
})

export const getBlogData = createServerFn({ method: 'GET' }).handler(async () => {
  const [articles, stats] = await Promise.all([
    loadAllArticles(),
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
    const own = await loadOwnPost(slug).catch((err: unknown) => {
      console.error('Own post could not be loaded', err)
      return undefined
    })
    const article = own ?? (await loadArticle(slug).catch(() => null))
    if (!article) {
      if (own === undefined) throw new Error('Articles are unavailable right now')
      return null
    }
    const all = await loadAllArticles().catch(() => [] as ArticleSummary[])
    const more = all.filter((a) => a.slug !== slug).slice(0, 3)
    const views = all.find((a) => a.slug === slug)?.views ?? null
    return { article: { ...article, views }, more }
  })
