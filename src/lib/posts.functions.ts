import { createServerFn } from '@tanstack/react-start'
import { getCookie, getRequest, setCookie, setResponseHeader } from '@tanstack/react-start/server'
import { and, count, desc, eq, inArray, ne } from 'drizzle-orm'
import { z } from 'zod'
import { getDb } from '@/db/client.server'
import { answers, images, posts } from '@/db/schema'
import { requireAdmin, requireSameOrigin } from '@/lib/admin.server'
import { authConfigured, isAdmin } from '@/lib/auth.server'
import { parseBody, withBlockIds } from '@/lib/blocks'
import { loadArticles } from '@/lib/articles.server'

export type PostRow = {
  id: string
  slug: string
  title: string
  description: string
  tags: string[]
  cover: string
  body: string
  status: 'draft' | 'published'
}

const id = z.string().min(1).max(80)
const postInput = z.object({
  id: id.nullable(),
  title: z.string().trim().min(1, 'Add a title first').max(140),
  slug: z
    .string()
    .max(100)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use only small letters, numbers and dashes in the link'),
  description: z.string().trim().max(300),
  tags: z.array(z.string().regex(/^[a-z0-9]{1,40}$/, 'Tags can only have small letters and numbers')).max(4, 'Use four tags or fewer'),
  cover: z.union([z.literal(''), z.string().regex(/^\/api\/image\/[0-9a-f-]{36}$/), z.url({ protocol: /^https$/, error: 'The cover has to be an https link' })]),
  body: z.string().max(200_000),
})

function check<T>(schema: z.ZodType<T>) {
  return (input: T) => {
    const result = schema.safeParse(input)
    if (!result.success) throw new Error(result.error.issues[0].message)
    return result.data
  }
}

function problems(p: Pick<PostRow, 'description' | 'body'>) {
  const list = [...parseBody(p.body).errors]
  if (!p.description) list.push('Add a short description. Google and the blog list show it.')
  if (!p.body.trim()) list.push('The post is empty.')
  return list
}

const toRow = (p: typeof posts.$inferSelect): PostRow => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  description: p.description,
  tags: p.tags,
  cover: p.cover ?? '',
  body: p.body,
  status: p.status,
})

export const listPosts = createServerFn({ method: 'GET' }).handler(async () => {
  await requireAdmin()
  const db = await getDb()
  const [rows, votes] = await Promise.all([
    db
      .select({ id: posts.id, title: posts.title, slug: posts.slug, status: posts.status, updatedAt: posts.updatedAt })
      .from(posts)
      .orderBy(desc(posts.updatedAt)),
    db.select({ id: answers.postId, n: count() }).from(answers).groupBy(answers.postId),
  ])
  const totals = new Map(votes.map((v) => [v.id, v.n]))
  return rows.map((r) => ({ ...r, updatedAt: r.updatedAt.toISOString(), answers: totals.get(r.id) ?? 0 }))
})

export const getPostForEdit = createServerFn({ method: 'GET' })
  .validator(check(id))
  .handler(async ({ data }): Promise<{ access: boolean; post: PostRow | null }> => {
    if (!authConfigured() || !(await isAdmin(getRequest().headers))) return { access: false, post: null }
    if (data === 'new') return { access: true, post: null }
    const db = await getDb()
    const row = (await db.select().from(posts).where(eq(posts.id, data))).at(0)
    return { access: true, post: row ? toRow(row) : null }
  })

export const savePost = createServerFn({ method: 'POST' })
  .validator(check(postInput))
  .handler(async ({ data }): Promise<PostRow> => {
    await requireAdmin()
    const db = await getDb()
    const { id: postId, ...input } = data
    const values = { ...input, cover: input.cover || null, body: withBlockIds(input.body), updatedAt: new Date() }

    const [mine, devto] = await Promise.all([
      db
        .select({ id: posts.id })
        .from(posts)
        .where(postId ? and(eq(posts.slug, input.slug), ne(posts.id, postId)) : eq(posts.slug, input.slug)),
      loadArticles().catch(() => []),
    ])
    if (mine.length || devto.some((a) => a.slug === input.slug)) throw new Error('Another post already uses this link. Change it a little.')

    if (!postId) {
      const [row] = await db
        .insert(posts)
        .values({ id: crypto.randomUUID(), ...values })
        .returning()
      return toRow(row)
    }
    const current = (await db.select({ status: posts.status, slug: posts.slug }).from(posts).where(eq(posts.id, postId))).at(0)
    if (!current) throw new Error('This post was deleted')
    if (current.status === 'published') {
      const list = problems(values)
      if (list.length) throw new Error(list[0])
      if (current.slug !== input.slug) throw new Error('The link can’t change while the post is live')
    }
    const [row] = await db.update(posts).set(values).where(eq(posts.id, postId)).returning()
    return toRow(row)
  })

export const setPublished = createServerFn({ method: 'POST' })
  .validator(z.object({ id, published: z.boolean() }))
  .handler(async ({ data }): Promise<PostRow> => {
    await requireAdmin()
    const db = await getDb()
    const row = (await db.select().from(posts).where(eq(posts.id, data.id))).at(0)
    if (!row) throw new Error('This post was deleted')
    if (data.published) {
      const list = problems(row)
      if (list.length) throw new Error(list[0])
    }
    const [next] = await db
      .update(posts)
      .set({ status: data.published ? 'published' : 'draft', publishedAt: row.publishedAt ?? (data.published ? new Date() : null) })
      .where(eq(posts.id, data.id))
      .returning()
    return toRow(next)
  })

export const uploadImage = createServerFn({ method: 'POST' })
  .validator(check(z.object({ type: z.enum(['image/webp', 'image/jpeg']), data: z.base64().min(1).max(2_800_000, 'That photo is too big. Try a smaller one.') })))
  .handler(async ({ data }) => {
    await requireAdmin()
    const db = await getDb()
    const imageId = crypto.randomUUID()
    await db.insert(images).values({ id: imageId, ...data })
    return { url: `/api/image/${imageId}` }
  })

export const deletePost = createServerFn({ method: 'POST' })
  .validator(z.object({ id }))
  .handler(async ({ data }) => {
    await requireAdmin()
    const db = await getDb()
    await db.delete(posts).where(eq(posts.id, data.id))
  })

export type BlockResult = { mine: string; counts: Record<string, number> }
export type Results = Record<string, BlockResult>

const VOTER = 'km_voter'

async function resultsFor(postId: string, voter: string): Promise<Results> {
  const db = await getDb()
  const mine = await db
    .select({ blockId: answers.blockId, choice: answers.choice })
    .from(answers)
    .where(and(eq(answers.postId, postId), eq(answers.voter, voter)))
  if (!mine.length) return {}
  const rows = await db
    .select({ blockId: answers.blockId, choice: answers.choice, n: count() })
    .from(answers)
    .where(
      and(
        eq(answers.postId, postId),
        inArray(
          answers.blockId,
          mine.map((m) => m.blockId),
        ),
      ),
    )
    .groupBy(answers.blockId, answers.choice)
  const out: Results = {}
  for (const m of mine) out[m.blockId] = { mine: m.choice, counts: {} }
  for (const r of rows) out[r.blockId].counts[r.choice] = r.n
  return out
}

function readVoter() {
  const value = getCookie(VOTER)
  return value && z.uuid().safeParse(value).success ? value : null
}

export const getResults = createServerFn({ method: 'GET' })
  .validator(check(id))
  .handler(async ({ data }) => {
    setResponseHeader('cache-control', 'private, no-store')
    const voter = readVoter()
    return voter ? resultsFor(data, voter) : {}
  })

export const sendAnswer = createServerFn({ method: 'POST' })
  .validator(z.object({ postId: id, blockId: id, choice: z.string().min(1).max(200) }))
  .handler(async ({ data }) => {
    requireSameOrigin()
    const db = await getDb()
    const post = (
      await db
        .select({ body: posts.body })
        .from(posts)
        .where(and(eq(posts.id, data.postId), eq(posts.status, 'published')))
    ).at(0)
    const block = post && parseBody(post.body).parts.find((p) => p.type !== 'md' && p.id === data.blockId)
    if (!block || block.type === 'md' || !block.options.includes(data.choice)) throw new Error('That option isn’t there any more')

    let voter = readVoter()
    if (!voter) {
      voter = crypto.randomUUID()
      setCookie(VOTER, voter, {
        httpOnly: true,
        sameSite: 'lax',
        secure: !import.meta.env.DEV,
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
      })
    }
    await db.insert(answers).values({ ...data, voter }).onConflictDoNothing()
    return resultsFor(data.postId, voter)
  })
