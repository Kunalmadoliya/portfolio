import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { and, asc, eq } from 'drizzle-orm'
import { z } from 'zod'
import { getDb } from '@/db/client.server'
import { classWork, classes, topicProgress } from '@/db/schema'
import { requireAdmin } from '@/lib/admin.server'
import { authConfigured, isAdmin } from '@/lib/auth.server'
import { MARKS, WORK_KINDS, daysUntil } from '@/lib/attendance'
import type { ClassRow, WorkRow } from '@/lib/attendance'
import { TOPIC_IDS } from '@/learn'

export type LearnState = { ok: boolean; classes: ClassRow[]; work: WorkRow[]; done: string[]; now: number }

async function readState(): Promise<LearnState> {
  const db = await getDb()
  const [rows, work, topics] = await Promise.all([
    db
      .select({ id: classes.id, track: classes.track, date: classes.date, title: classes.title, status: classes.status })
      .from(classes)
      .orderBy(asc(classes.date), asc(classes.id)),
    db
      .select({ classId: classWork.classId, kind: classWork.kind, state: classWork.state, url: classWork.url })
      .from(classWork)
      .catch((err: unknown) => {
        console.error('Class work could not be loaded. Run npm run db:setup if the table is missing.', err)
        return [] as WorkRow[]
      }),
    db.select({ id: topicProgress.topicId }).from(topicProgress),
  ])
  return { ok: true, classes: rows, work, done: topics.map((t) => t.id).filter((id) => TOPIC_IDS.has(id)), now: Date.now() }
}

export const getLearnState = createServerFn({ method: 'GET' }).handler(async (): Promise<LearnState> => {
  try {
    return await readState()
  } catch (err) {
    console.error('Learning data could not be loaded', err)
    return { ok: false, classes: [], work: [], done: [], now: Date.now() }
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

export const setWork = createServerFn({ method: 'POST' })
  .validator((input: { id: string; kind: WorkRow['kind']; state: WorkRow['state'] | null; url: string }) => {
    const result = z.object({ id: classId, kind: z.enum(WORK_KINDS), state: z.enum(['done', 'none']).nullable(), url: workUrl }).safeParse(input)
    if (!result.success) throw new Error('Use an https link, or pick one of your posts')
    return result.data
  })
  .handler(async ({ data }) => {
    await requireAdmin()
    const db = await getDb()
    const row = (await db.select({ date: classes.date }).from(classes).where(eq(classes.id, data.id))).at(0)
    if (!row) throw new Error('That class no longer exists')
    if (daysUntil(row.date, Date.now()) > 0) throw new Error('This class hasn’t happened yet')
    if (!data.state) {
      await db.delete(classWork).where(and(eq(classWork.classId, data.id), eq(classWork.kind, data.kind)))
      return
    }
    const values = { state: data.state, url: data.state === 'done' && data.url ? data.url : null, updatedAt: new Date() }
    await db
      .insert(classWork)
      .values({ classId: data.id, kind: data.kind, ...values })
      .onConflictDoUpdate({ target: [classWork.classId, classWork.kind], set: values })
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
