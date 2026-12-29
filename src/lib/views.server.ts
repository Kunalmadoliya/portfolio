import { count, desc, sql } from 'drizzle-orm'
import { getDb, hasDb } from '@/db/client.server'
import { views } from '@/db/schema'
import { istToday } from '@/lib/attendance'
import { cached } from '@/lib/cache.server'
import type { PageViews } from '@/lib/views'

export function loadViewCounts(): Promise<Record<string, number>> {
  if (!hasDb()) return Promise.resolve({})
  return cached('views', 60_000, async () => {
    const db = await getDb()
    const rows = await db.select({ page: views.page, n: count() }).from(views).groupBy(views.page)
    return Object.fromEntries(rows.map((r) => [r.page, r.n]))
  }).catch((err: unknown) => {
    console.error('Views could not be loaded. Run npm run db:setup if the table is missing.', err)
    return {}
  })
}

export async function saveView(page: string, visitor: string) {
  const db = await getDb()
  await db.insert(views).values({ page, visitor }).onConflictDoNothing()
}

export async function viewReport(now = Date.now()): Promise<PageViews[]> {
  const db = await getDb()
  const today = new Date(`${istToday(now)}T00:00:00+05:30`)
  const since = (t: number) => sql<number>`count(*) filter (where ${views.viewedAt} >= ${new Date(t).toISOString()}::timestamptz)`.mapWith(Number)
  return db
    .select({ page: views.page, total: count(), today: since(today.getTime()), week: since(today.getTime() - 6 * 86_400_000) })
    .from(views)
    .groupBy(views.page)
    .orderBy(desc(count()), views.page)
}
