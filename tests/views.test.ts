import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { formatViews, isBot, isNotesPage, parsePage, publicViews } from '@/lib/views'

const PHONE = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36'

describe('isBot', () => {
  it('lets real browsers through', () => {
    expect(isBot(PHONE)).toBe(false)
    expect(isBot('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1')).toBe(false)
    expect(isBot('Mozilla/5.0 (Linux; Android 14; CUBOT KINGKONG 9) AppleWebKit/537.36 Chrome/143.0.0.0 Mobile Safari/537.36')).toBe(false)
  })
  it('stops crawlers, tools and empty agents', () => {
    const agents = [
      '',
      null,
      'curl/8.9.1',
      'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)',
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
      'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/143.0.0.0 Safari/537.36',
    ]
    for (const a of agents) expect(isBot(a), String(a)).toBe(true)
  })
})

describe('pages', () => {
  it('accepts only blog and notes pages', () => {
    expect(parsePage('blog/how-rag-works')).toEqual({ kind: 'blog', slug: 'how-rag-works' })
    expect(parsePage('notes/docker')).toEqual({ kind: 'notes', slug: 'docker' })
    for (const p of ['work/x', 'blog/', 'blog/a/b', 'blog/<script>']) expect(parsePage(p), p).toBeNull()
    expect(isNotesPage('not-a-topic')).toBe(false)
  })
  it('hides small numbers and shortens big ones', () => {
    expect(publicViews(undefined)).toBeNull()
    expect(publicViews(9)).toBeNull()
    expect(publicViews(10)).toBe(10)
    expect([1, 999, 1000, 1999, 12_340].map(formatViews)).toEqual(['1 view', '999 views', '1k views', '1.9k views', '12.3k views'])
  })
})

describe('saved views', () => {
  beforeAll(() => {
    process.env.PGLITE_DIR = mkdtempSync(join(tmpdir(), 'km-views-'))
  })
  it('counts each reader once per page, however often they reload', async () => {
    const { saveView, viewReport } = await import('@/lib/views.server')
    const [a, b] = [crypto.randomUUID(), crypto.randomUUID()]
    for (let i = 0; i < 5; i++) await saveView('blog/one', a)
    await saveView('blog/one', b)
    await saveView('notes/docker', a)
    expect(await viewReport()).toEqual([
      { page: 'blog/one', total: 2, today: 2, week: 2 },
      { page: 'notes/docker', total: 1, today: 1, week: 1 },
    ])
    expect(await viewReport(Date.now() + 2 * 86_400_000)).toMatchObject([{ total: 2, today: 0, week: 2 }, { total: 1, today: 0, week: 1 }])
    expect(await viewReport(Date.now() + 8 * 86_400_000)).toMatchObject([{ total: 2, week: 0 }, { total: 1, week: 0 }])
  })
}, 30_000)
