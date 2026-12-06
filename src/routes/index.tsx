import { createFileRoute } from '@tanstack/react-router'
import { Hero } from '@/components/site/Hero'
import { Work } from '@/components/site/Work'
import { ClientWork } from '@/components/site/ClientWork'
import { Dashboard } from '@/components/site/Dashboard'
import { Writing } from '@/components/site/Writing'
import { Experience } from '@/components/site/Experience'
import { Contact } from '@/components/site/Contact'
import { getHomeData } from '@/lib/data'
import { DESCRIPTION, TITLE, homeSchema, pageMeta, ldScript } from '@/lib/site'
import { PROFILE } from '@/content'

export const Route = createFileRoute('/')({
  loader: () => getHomeData(),
  staleTime: 5 * 60_000,
  head: () => {
    const base = pageMeta({ title: TITLE, description: DESCRIPTION, path: '/', type: 'profile' })
    return {
      scripts: [ldScript(homeSchema())],
      meta: [
        ...base.meta,
        { property: 'profile:first_name', content: 'Kunal' },
        { property: 'profile:last_name', content: 'Madoliya' },
        { property: 'profile:username', content: 'Kunalmadoliya' },
      ],
      links: [
        ...base.links,
        { rel: 'preload', as: 'image', href: PROFILE.avatar, fetchPriority: 'high' },
      ],
    }
  },
  component: HomePage,
})

function HomePage() {
  const { articles, stats } = Route.useLoaderData()

  return (
    <main id="main">
      <Hero articleCount={articles.length} />
      <Work />
      <ClientWork />
      <Dashboard stats={stats} />
      <Writing articles={articles} />
      <Experience />
      <Contact />
    </main>
  )
}
