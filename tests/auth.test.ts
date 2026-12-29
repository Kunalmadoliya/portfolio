import { PGlite } from '@electric-sql/pglite'
import { drizzle } from 'drizzle-orm/pglite'
import { migrate } from 'drizzle-orm/pglite/migrator'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import * as schema from '@/db/schema'
import type { Db } from '@/db/client.server'

vi.mock('better-auth/tanstack-start', () => ({ tanstackStartCookies: () => ({ id: 'cookies' }) }))

const BASE = 'http://localhost:3000'
let db: Db

beforeAll(async () => {
  process.env.BETTER_AUTH_SECRET = 'test-secret-that-is-long-enough-0123456789'
  process.env.GITHUB_CLIENT_ID = 'id'
  process.env.GITHUB_CLIENT_SECRET = 'secret'
  process.env.BETTER_AUTH_URL = BASE
  const pg = drizzle(new PGlite(), { schema })
  await migrate(pg, { migrationsFolder: 'drizzle' })
  db = pg
  ;(globalThis as typeof globalThis & { __kmDb?: Promise<Db> }).__kmDb = Promise.resolve(db)
})

afterEach(() => vi.unstubAllGlobals())

const jar = (res: Response) =>
  res.headers
    .getSetCookie()
    .map((c) => c.split(';')[0])
    .join('; ')

async function signIn(githubId: number) {
  const { getAuth } = await import('@/lib/auth.server')
  const auth = await getAuth()
  const email = `${githubId}@example.com`
  const reply = (body: unknown) => new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } })
  vi.stubGlobal('fetch', async (input: string | URL | Request) => {
    const url = input instanceof Request ? input.url : String(input)
    if (url.includes('access_token')) return reply({ access_token: 't', token_type: 'bearer', scope: 'user:email' })
    if (url.endsWith('/user/emails')) return reply([{ email, primary: true, verified: true }])
    if (url.endsWith('/user')) return reply({ id: githubId, login: 'x', name: 'X', email, avatar_url: '' })
    throw new Error(`Unexpected request to ${url}`)
  })
  const start = await auth.handler(
    new Request(`${BASE}/api/auth/sign-in/social`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: BASE },
      body: JSON.stringify({ provider: 'github', callbackURL: '/logintheblog', errorCallbackURL: '/logintheblog' }),
    }),
  )
  const { url } = (await start.json()) as { url: string }
  const state = new URL(url).searchParams.get('state')
  return auth.handler(new Request(`${BASE}/api/auth/callback/github?code=c&state=${state}`, { headers: { cookie: jar(start) } }))
}

describe('admin sign-in', () => {
  it('turns away every other GitHub account', async () => {
    const { isAdmin } = await import('@/lib/auth.server')
    const res = await signIn(42)
    expect(res.headers.get('location')).toContain('/logintheblog?error=unable_to_get_user_info')
    expect(await db.select().from(schema.user)).toHaveLength(0)
    expect(await isAdmin(new Headers({ cookie: jar(res) }))).toBe(false)
  })
  it('lets the owner in and rejects a changed cookie', async () => {
    const { isAdmin } = await import('@/lib/auth.server')
    const res = await signIn(107791875)
    expect(res.headers.get('location')).toMatch(/\/logintheblog$/)
    const cookie = jar(res)
    expect(await isAdmin(new Headers({ cookie }))).toBe(true)
    expect(await isAdmin(new Headers({ cookie: cookie.replace(/session_token=.{6}/, 'session_token=AAAAAA') }))).toBe(false)
    expect(await isAdmin(new Headers())).toBe(false)
  })
})
