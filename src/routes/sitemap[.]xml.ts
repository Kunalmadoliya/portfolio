import { createFileRoute } from '@tanstack/react-router'
import { loadAllArticles } from '@/lib/articles.server'
import { SITE_URL } from '@/lib/site'
import { NOTE_TOPICS } from '@/notes'
import { TRACKS } from '@/learn'

const PER_PAGE = 9

function esc(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const articles = await loadAllArticles().catch(() => [])
        const today = new Date().toISOString().slice(0, 10)
        const newest = articles[0]?.publishedAt.slice(0, 10) ?? today
        const pages = Math.max(1, Math.ceil(articles.length / PER_PAGE))

        const urls: { loc: string; lastmod: string; changefreq: string; priority: string; image?: string }[] = [
          { loc: `${SITE_URL}/`, lastmod: today, changefreq: 'weekly', priority: '1.0', image: `${SITE_URL}/og-image.jpg` },
          { loc: `${SITE_URL}/blog`, lastmod: newest, changefreq: 'weekly', priority: '0.9' },
          { loc: `${SITE_URL}/notes`, lastmod: today, changefreq: 'monthly', priority: '0.8' },
          { loc: `${SITE_URL}/journey`, lastmod: today, changefreq: 'daily', priority: '0.8' },
          ...TRACKS.map((t) => ({ loc: `${SITE_URL}/learn/${t.slug}`, lastmod: today, changefreq: 'weekly', priority: '0.7' })),
          ...NOTE_TOPICS.map((t) => ({ loc: `${SITE_URL}/notes/${t.slug}`, lastmod: today, changefreq: 'monthly', priority: '0.7' })),
          ...Array.from({ length: pages - 1 }, (_, i) => ({
            loc: `${SITE_URL}/blog?page=${i + 2}`,
            lastmod: newest,
            changefreq: 'weekly',
            priority: '0.4',
          })),
          ...articles.map((a) => ({
            loc: `${SITE_URL}/blog/${a.slug}`,
            lastmod: (a.editedAt ?? a.publishedAt).slice(0, 10),
            changefreq: 'monthly',
            priority: '0.7',
            image: a.cover ?? undefined,
          })),
          { loc: `${SITE_URL}/kunalmadoliya-resume.pdf`, lastmod: today, changefreq: 'monthly', priority: '0.5' },
        ]

        const body =
          `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
          urls
            .map(
              (u) =>
                `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority>` +
                (u.image ? `<image:image><image:loc>${esc(u.image)}</image:loc></image:image>` : '') +
                `</url>`,
            )
            .join('\n') +
          `\n</urlset>\n`

        return new Response(body, {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            'Cache-Control': 'public, max-age=3600, s-maxage=3600',
          },
        })
      },
    },
  },
})
