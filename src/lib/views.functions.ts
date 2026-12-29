import { createServerFn } from '@tanstack/react-start'
import { getRequest, setResponseHeader } from '@tanstack/react-start/server'
import { z } from 'zod'
import { hasDb } from '@/db/client.server'
import { requireAdmin, requireSameOrigin } from '@/lib/admin.server'
import { loadAllArticles } from '@/lib/articles.server'
import { isAdmin } from '@/lib/auth.server'
import { isBot, isNotesPage, notesPage, parsePage, publicViews } from '@/lib/views'
import { loadViewCounts, saveView, viewReport } from '@/lib/views.server'
import { ensureVoter } from '@/lib/voter.server'
import { NOTE_TOPICS } from '@/notes'

async function pageExists(page: string) {
  const found = parsePage(page)
  if (!found) return false
  if (found.kind === 'notes') return isNotesPage(found.slug)
  return (await loadAllArticles()).some((a) => a.slug === found.slug)
}

export const recordView = createServerFn({ method: 'POST' })
  .validator(z.object({ page: z.string().min(1).max(210) }))
  .handler(async ({ data }) => {
    requireSameOrigin()
    setResponseHeader('cache-control', 'private, no-store')
    const { headers } = getRequest()
    if (!hasDb() || isBot(headers.get('user-agent'))) return
    if (!(await pageExists(data.page))) return
    if (await isAdmin(headers)) return
    await saveView(data.page, ensureVoter())
  })

export const getNoteViews = createServerFn({ method: 'GET' }).handler(async () => {
  const counts = await loadViewCounts()
  return Object.fromEntries(NOTE_TOPICS.map((t) => [t.slug, publicViews(counts[notesPage(t.slug)])]))
})

export const getViewReport = createServerFn({ method: 'GET' }).handler(async () => {
  setResponseHeader('cache-control', 'private, no-store')
  await requireAdmin()
  return viewReport()
})
