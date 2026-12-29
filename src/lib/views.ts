import { NOTE_TOPICS } from '@/notes'

export const SHOW_VIEWS_FROM = 10
export const READ_SECONDS = 10

export type PageViews = { page: string; total: number; today: number; week: number }

const BOT =
  /(?<!cu)bot\b|bot[/;_-]|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|facebookcatalog|whatsapp\/|embedly|curl|wget|python|okhttp|axios|node-fetch|undici|go-http|java\/|libwww|scrapy|phantom|puppeteer|playwright|selenium|monitor|pingdom|gptbot|chatgpt|claude|perplexity|bytespider|dataprovider/i

export function isBot(userAgent: string | null | undefined) {
  return !userAgent || userAgent.length < 20 || BOT.test(userAgent)
}

export const blogPage = (slug: string) => `blog/${slug}`
export const notesPage = (slug: string) => `notes/${slug}`

export function parsePage(page: string) {
  const found = /^(blog|notes)\/([a-z0-9-]{1,200})$/i.exec(page)
  return found ? { kind: found[1] as 'blog' | 'notes', slug: found[2] } : null
}

export const isNotesPage = (slug: string) => NOTE_TOPICS.some((t) => t.slug === slug)

export function publicViews(total: number | undefined) {
  return total !== undefined && total >= SHOW_VIEWS_FROM ? total : null
}

export function formatViews(n: number) {
  const short = n < 1000 ? String(n) : `${(Math.floor(n / 100) / 10).toFixed(1).replace(/\.0$/, '')}k`
  return `${short} ${n === 1 ? 'view' : 'views'}`
}
