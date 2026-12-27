import { NOTE_TOPICS } from '@/notes'
import { TRACKS } from '@/learn'
import { createFileRoute } from '@tanstack/react-router'
import { CLIENT_WORK, EXPERIENCE, MANUAL_STATS, PROFILE, PROJECTS, CERTIFICATES } from '@/content'
import { loadAllArticles } from '@/lib/articles.server'
import { SITE_URL } from '@/lib/site'

export const Route = createFileRoute('/llms.txt')({
  server: {
    handlers: {
      GET: async () => {
        const articles = await loadAllArticles().catch(() => [])
        const lines = [
          `# Kunal Madoliya`,
          ``,
          `> AI engineer in New Delhi, India. Builds AI apps for problems he has run into himself: retrieval-augmented generation (RAG), AI agents, LLM evaluation and voice AI, on a full-stack TypeScript foundation. Open to AI engineer and full-stack roles.`,
          ``,
          `- Email: ${PROFILE.email}`,
          `- Website: ${SITE_URL}`,
          `- Resume (PDF): ${SITE_URL}${PROFILE.cv}`,
          `- GitHub: ${PROFILE.github}`,
          `- LinkedIn: ${PROFILE.linkedin}${MANUAL_STATS.linkedinFollowers ? ` (${MANUAL_STATS.linkedinFollowers} followers)` : ''}`,
          `- X: ${PROFILE.x}${MANUAL_STATS.xFollowers ? ` (${MANUAL_STATS.xFollowers} followers)` : ''}`,
          `- dev.to: ${PROFILE.devto}`,
          ``,
          `## Projects`,
          ``,
          ...PROJECTS.map(
            (p) =>
              `- [${p.name}](${SITE_URL}/work/${p.slug}): ${p.summary} ${p.why}` +
              (p.demo ? ` Live: ${p.demo}` : '') +
              (p.code ? ` Code: ${p.code}` : ''),
          ),
          ``,
          `## Internship and freelance work`,
          ``,
          ...CLIENT_WORK.map((c) => `- ${c.name} (${c.role}, ${c.when}): ${c.what}${c.href ? ` ${c.href}` : ''}`),
          ``,
          `## Experience and education`,
          ``,
          ...EXPERIENCE.map((e) => `- ${e.when}: ${e.title}, ${e.org}. ${e.note}`),
          ``,
          `## Articles`,
          ``,
          ...articles.map((a) => `- [${a.title}](${SITE_URL}/blog/${a.slug}): ${a.description}`),
          ``,
          `## Certificates`,
          ``,
          ...CERTIFICATES.map((c) => `- ${c.name} (${c.issuer}, ${c.year}). Verify: ${c.verify}`),
          ``,
          `## Notes: what I learned in 2026`,
          ``,
          `Summaries of my handwritten study notes: ${SITE_URL}/notes`,
          ``,
          ...NOTE_TOPICS.map((t) => `- [${t.name} notes](${SITE_URL}/notes/${t.slug}) (${t.when}, ${t.size}): ${t.summary} Covers ${t.covered.join(', ')}.`),
          ``,
          `## Learning in 2027`,
          ``,
          `Live roadmap and class attendance: ${SITE_URL}/journey`,
          ``,
          ...TRACKS.map((t) => `- [${t.name} roadmap](${SITE_URL}/learn/${t.slug}): ${t.summary}`),
          ``,
          `## Optional`,
          ``,
          `- [Sitemap](${SITE_URL}/sitemap.xml)`,
          `- [All articles](${SITE_URL}/blog)`,
          ``,
        ]
        return new Response(lines.join('\n'), {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=3600, s-maxage=3600',
          },
        })
      },
    },
  },
})
