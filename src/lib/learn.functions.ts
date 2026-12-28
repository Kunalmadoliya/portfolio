import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { asc, desc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { getDb } from '@/db/client.server'
import { classes, goals, gymDays, posts, topicProgress, work } from '@/db/schema'
import { requireAdmin } from '@/lib/admin.server'
import { authConfigured, isAdmin } from '@/lib/auth.server'
import { MARKS, WORK_KINDS, daysUntil, istToday } from '@/lib/attendance'
import type { ClassRow, WorkItem, WorkKind } from '@/lib/attendance'
import { GYM_PARTS, GYM_STATUSES } from '@/lib/gym'
import type { GymDay } from '@/lib/gym'
import { TOPIC_IDS } from '@/learn'

export type LearnState = { ok: boolean; classes: ClassRow[]; work: WorkItem[]; done: string[]; gym: GymDay[]; gymReady: boolean; gymGoal: string; now: number }

function orElse<T>(what: string, fallback: T) {
  return (err: unknown) => {
    console.error(`${what} could not be loaded. Run npm run db:setup if the table is missing.`, err)
    return fallback
  }
}

async function readState(): Promise<LearnState> {
  const db = await getDb()
  const [rows, logged, published, topics, gym, goal] = await Promise.all([
    db
      .select({ id: classes.id, track: classes.track, date: classes.date, title: classes.title, status: classes.status })
      .from(classes)
      .orderBy(asc(classes.date), asc(classes.id)),
    db
      .select({ id: work.id, kind: work.kind, title: work.title, url: work.url, date: work.date, classId: work.classId })
      .from(work)
      .catch(orElse<WorkItem[]>('Work', [])),
    db
      .select({ slug: posts.slug, title: posts.title, at: posts.publishedAt })
      .from(posts)
      .where(eq(posts.status, 'published'))
      .orderBy(desc(posts.publishedAt))
      .catch(orElse<{ slug: string; title: string; at: Date | null }[]>('Posts', [])),
    db.select({ id: topicProgress.topicId }).from(topicProgress),
    db
      .select({ date: gymDays.date, status: gymDays.status, parts: gymDays.parts })
      .from(gymDays)
      .orderBy(asc(gymDays.date))
      .catch(orElse<GymDay[] | null>('Gym days', null)),
    db
      .select({ text: goals.text })
      .from(goals)
      .where(eq(goals.key, 'gym'))
      .catch(orElse<{ text: string }[]>('Gym goal', [])),
  ])
  const listed = new Set(logged.map((w) => w.url))
  const own: WorkItem[] = published
    .filter((p) => p.at && !listed.has(`/blog/${p.slug}`))
    .map((p) => ({ id: `post:${p.slug}`, kind: 'blog', title: p.title, url: `/blog/${p.slug}`, date: istToday(p.at!.getTime()), classId: null, auto: true }))
  return {
    ok: true,
    classes: rows,
    work: [...logged, ...own].sort((a, b) => b.date.localeCompare(a.date)),
    done: topics.map((t) => t.id).filter((id) => TOPIC_IDS.has(id)),
    gym: gym ?? [],
    gymReady: gym !== null,
    gymGoal: goal.at(0)?.text ?? '',
    now: Date.now(),
  }
}

export const getLearnState = createServerFn({ method: 'GET' }).handler(async (): Promise<LearnState> => {
  try {
    return await readState()
  } catch (err) {
    console.error('Learning data could not be loaded', err)
    return { ok: false, classes: [], work: [], done: [], gym: [], gymReady: false, gymGoal: '', now: Date.now() }
  }
})

export const getAdminState = createServerFn({ method: 'GET' }).handler(async () => {
  if (!authConfigured()) return { access: 'setup' as const, state: null }
  if (!(await isAdmin(getRequest().headers))) return { access: 'signed-out' as const, state: null }
  return { access: 'admin' as const, state: await readState() }
})

const classId = z.string().min(1).max(80)
const isoDate = z.iso.date()
const title = z.string().trim().min(1).max(120)

export const markClass = createServerFn({ method: 'POST' })
  .validator(z.object({ id: classId, status: z.enum(MARKS).nullable() }))
  .handler(async ({ data }) => {
    await requireAdmin()
    const db = await getDb()
    const row = (await db.select({ date: classes.date }).from(classes).where(eq(classes.id, data.id))).at(0)
    if (!row) throw new Error('That class no longer exists')
    if (data.status && data.status !== 'off' && daysUntil(row.date, Date.now()) > 0) {
      throw new Error('This class hasn’t happened yet')
    }
    await db
      .update(classes)
      .set({ status: data.status, markedAt: data.status ? new Date() : null })
      .where(eq(classes.id, data.id))
  })

const workUrl = z.union([
  z.literal(''),
  z.string().max(300).regex(/^\/(blog|notes)\/[a-z0-9-]+$/),
  z.url({ protocol: /^https$/ }).max(500),
])

export const addWork = createServerFn({ method: 'POST' })
  .validator((input: { kind: WorkKind; title: string; url: string; date: string; classId: string | null }) => {
    const result = z.object({ kind: z.enum(WORK_KINDS), title, url: workUrl, date: isoDate, classId: classId.nullable() }).safeParse(input)
    if (!result.success) {
      throw new Error(result.error.issues.some((i) => i.path[0] === 'url') ? 'Use an https link, or pick one of your posts' : 'Add a title and a date')
    }
    return result.data
  })
  .handler(async ({ data }) => {
    await requireAdmin()
    if (daysUntil(data.date, Date.now()) > 0) throw new Error('That date hasn’t come yet')
    const db = await getDb()
    await db.insert(work).values({ ...data, id: crypto.randomUUID(), url: data.url || null })
  })

export const deleteWork = createServerFn({ method: 'POST' })
  .validator(z.object({ id: classId }))
  .handler(async ({ data }) => {
    await requireAdmin()
    const db = await getDb()
    await db.delete(work).where(eq(work.id, data.id))
  })

export const markGym = createServerFn({ method: 'POST' })
  .validator(z.object({ date: isoDate, status: z.enum(GYM_STATUSES).nullable(), parts: z.array(z.enum(GYM_PARTS)).max(GYM_PARTS.length) }))
  .handler(async ({ data }) => {
    await requireAdmin()
    if (daysUntil(data.date, Date.now()) > 0) throw new Error('That day hasn’t come yet')
    const db = await getDb()
    if (!data.status) {
      await db.delete(gymDays).where(eq(gymDays.date, data.date))
      return
    }
    const values = { status: data.status, parts: data.status === 'done' ? [...new Set(data.parts)] : [], updatedAt: new Date() }
    await db.insert(gymDays).values({ date: data.date, ...values }).onConflictDoUpdate({ target: gymDays.date, set: values })
  })

export const setGymGoal = createServerFn({ method: 'POST' })
  .validator(z.object({ text: z.string().trim().max(160) }))
  .handler(async ({ data }) => {
    await requireAdmin()
    const db = await getDb()
    if (!data.text) {
      await db.delete(goals).where(eq(goals.key, 'gym'))
      return
    }
    const values = { text: data.text, updatedAt: new Date() }
    await db.insert(goals).values({ key: 'gym', ...values }).onConflictDoUpdate({ target: goals.key, set: values })
  })

export const addClass = createServerFn({ method: 'POST' })
  .validator(z.object({ track: z.enum(['sde', 'dsa', 'system-design', 'genai']), date: isoDate, title }))
  .handler(async ({ data }) => {
    await requireAdmin()
    const db = await getDb()
    await db.insert(classes).values({ id: crypto.randomUUID(), ...data })
  })

export const editClass = createServerFn({ method: 'POST' })
  .validator(z.object({ id: classId, date: isoDate, title }))
  .handler(async ({ data }) => {
    await requireAdmin()
    const db = await getDb()
    await db.update(classes).set({ date: data.date, title: data.title }).where(eq(classes.id, data.id))
  })

export const deleteClass = createServerFn({ method: 'POST' })
  .validator(z.object({ id: classId }))
  .handler(async ({ data }) => {
    await requireAdmin()
    const db = await getDb()
    await db.delete(classes).where(eq(classes.id, data.id))
  })

export const setTopic = createServerFn({ method: 'POST' })
  .validator(z.object({ id: z.string().refine((id) => TOPIC_IDS.has(id), 'Unknown topic'), done: z.boolean() }))
  .handler(async ({ data }) => {
    await requireAdmin()
    const db = await getDb()
    if (data.done) await db.insert(topicProgress).values({ topicId: data.id }).onConflictDoNothing()
    else await db.delete(topicProgress).where(eq(topicProgress.topicId, data.id))
  })
