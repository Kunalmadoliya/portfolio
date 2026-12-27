import { CLIENT_WORK, EXPERIENCE, MANUAL_STATS, PROFILE, PROJECTS, CERTIFICATES } from '@/content'
import type { Project } from '@/content'

export const SITE_URL = 'https://www.kunalmadoliya.me'
export const SITE_NAME = 'Kunal Madoliya'
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`

export const UPDATED = '2026-12-27'

export const TITLE = 'Kunal Madoliya | AI Engineer building RAG apps and AI agents'
export const DESCRIPTION =
  "Kunal Madoliya is an AI engineer in New Delhi. I build RAG apps and AI agents for real problems, like Joblessly, which finds HR contacts for job seekers."

export const KEYWORDS = [
  'Kunal Madoliya',
  'AI Engineer',
  'GenAI Engineer',
  'Generative AI Engineer',
  'LLM Engineer',
  'AI Engineer New Delhi',
  'AI Engineer India',
  'RAG',
  'Retrieval-Augmented Generation',
  'AI agents',
  'LLM apps',
  'Vector search',
  'Prompt engineering',
  'AI guardrails',
  'Full stack AI developer',
  'TypeScript',
  'Next.js',
  'Joblessly',
  'PolicyExtract',
  'FillTheForm',
  'CopyPenLM',
  'Portfolio',
].join(', ')

export const SAME_AS = [PROFILE.github, PROFILE.linkedin, PROFILE.x, PROFILE.devto]

export function absolute(path: string) {
  return path.startsWith('http') ? path : `${SITE_URL}${path}`
}

export function pageMeta({
  title,
  description,
  path,
  image = OG_IMAGE,
  type = 'website',
}: {
  title: string
  description: string
  path: string
  image?: string
  type?: 'website' | 'article' | 'profile'
}) {
  const url = absolute(path)
  return {
    meta: [
      { title },
      { name: 'description', content: description },
      { property: 'og:type', content: type },
      { property: 'og:url', content: url },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:image', content: image },
      { property: 'og:image:alt', content: title },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}

export function ldScript(data: unknown) {
  return {
    type: 'application/ld+json',
    children: JSON.stringify(data).replace(/</g, '\u003c'),
  }
}

export const PERSON_ID = `${SITE_URL}/#person`

function followers(count: number, name: string, url: string) {
  return {
    '@type': 'InteractionCounter',
    interactionType: 'https://schema.org/FollowAction',
    userInteractionCount: count,
    interactionService: { '@type': 'WebSite', name, url },
  }
}

export function personSchema() {
  const nimit = EXPERIENCE[0]
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: PROFILE.name,
    url: SITE_URL,
    image: absolute(PROFILE.avatar),
    email: `mailto:${PROFILE.email}`,
    jobTitle: 'AI Engineer',
    description: DESCRIPTION,
    address: { '@type': 'PostalAddress', addressLocality: 'New Delhi', addressCountry: 'IN' },
    worksFor: {
      '@type': 'Organization',
      name: nimit.org,
      url: 'https://nimittech.com',
    },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'Dr. Akhilesh Das Gupta Institute of Professional Studies',
      parentOrganization: { '@type': 'CollegeOrUniversity', name: 'Guru Gobind Singh Indraprastha University' },
    },
    interactionStatistic: [
      ...(MANUAL_STATS.linkedinFollowers
        ? [followers(MANUAL_STATS.linkedinFollowers, 'LinkedIn', PROFILE.linkedin)]
        : []),
      ...(MANUAL_STATS.xFollowers ? [followers(MANUAL_STATS.xFollowers, 'X', PROFILE.x)] : []),
    ],
    ...(MANUAL_STATS.xFollowing
      ? {
          agentInteractionStatistic: {
            '@type': 'InteractionCounter',
            interactionType: 'https://schema.org/FollowAction',
            userInteractionCount: MANUAL_STATS.xFollowing,
            interactionService: { '@type': 'WebSite', name: 'X', url: 'https://x.com' },
          },
        }
      : {}),
    hasCredential: [
    ...CERTIFICATES.map((c) => ({
        '@type': 'EducationalOccupationalCredential',
        name: `${c.name} ${c.year}`,
        credentialCategory: 'certificate',
        url: c.verify,
        image: absolute(c.image),
        recognizedBy: { '@type': 'Organization', name: c.issuer, url: 'https://chaicode.com' },
      })),
    ],
    knowsAbout: [
      'Generative AI',
      'Large language models',
      'Retrieval-augmented generation',
      'AI agents',
      'Vector databases',
      'Prompt engineering',
      'AI guardrails',
      'LLM evaluation',
      'Model Context Protocol',
      'Prompt injection',
      'System design',
      'Caching',
      'Database sharding',
      'Docker',
      'SQL',
      'Data structures and algorithms',
      'JavaScript',
      'TypeScript',
      'Next.js',
      'Node.js',
      'PostgreSQL',
    ],
    sameAs: SAME_AS,
  }
}

export function breadcrumbs(trail: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...trail].map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: b.name, item: absolute(b.path) })),
  }
}

export function appSchema(p: Project) {
  return {
    '@type': 'SoftwareApplication',
    name: p.name,
    description: p.summary,
    applicationCategory: 'WebApplication',
    operatingSystem: 'Web',
    url: p.demo ?? `${SITE_URL}/work/${p.slug}`,
    ...(p.code ? { sameAs: p.code } : {}),
    author: { '@id': PERSON_ID },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  }
}

export function homeSchema() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: DESCRIPTION,
        inLanguage: 'en',
        publisher: { '@id': PERSON_ID },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${SITE_URL}/#profile`,
        url: SITE_URL,
        name: TITLE,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': PERSON_ID },
        dateModified: UPDATED,
      },
      personSchema(),
      {
        '@type': 'ItemList',
        name: 'Apps built by Kunal Madoliya',
        itemListElement: PROJECTS.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: appSchema(p),
        })),
      },
      {
        '@type': 'ItemList',
        name: 'Client and internship work',
        itemListElement: CLIENT_WORK.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: { '@type': 'CreativeWork', name: c.name, description: c.what, ...(c.href ? { url: c.href } : {}), creator: { '@id': PERSON_ID } },
        })),
      },
    ],
  }
}
