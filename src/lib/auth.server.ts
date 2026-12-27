import { betterAuth } from 'better-auth'
import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { github } from 'better-auth/social-providers'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { and, eq } from 'drizzle-orm'
import { getDb } from '@/db/client.server'
import type { Db } from '@/db/client.server'
import * as schema from '@/db/schema'

export const ADMIN_GITHUB_ID = '107791875'

export function authConfigured() {
  return !!(process.env.BETTER_AUTH_SECRET && process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET)
}

export function createAuth(db: Db) {
  const clientId = process.env.GITHUB_CLIENT_ID!
  const clientSecret = process.env.GITHUB_CLIENT_SECRET!
  const provider = github({ clientId, clientSecret })
  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL ?? (import.meta.env.DEV ? 'http://localhost:3000' : 'https://www.kunalmadoliya.me'),
    secret: process.env.BETTER_AUTH_SECRET,
    trustedOrigins: ['https://www.kunalmadoliya.me', 'https://kunalmadoliya.me'],
    database: drizzleAdapter(db, { provider: 'pg', schema }),
    socialProviders: {
      github: {
        clientId,
        clientSecret,
        getUserInfo: async (token) => {
          const info = await provider.getUserInfo(token)
          const id = (info?.data as { id?: number } | undefined)?.id
          return String(id) === ADMIN_GITHUB_ID ? info : null
        },
      },
    },
    account: { accountLinking: { enabled: false } },
    plugins: [tanstackStartCookies()],
  })
}

let instance: Promise<ReturnType<typeof createAuth>> | null = null

export function getAuth() {
  if (!authConfigured()) throw new Error('Sign-in is not set up')
  instance ??= getDb()
    .then(createAuth)
    .catch((err) => {
      instance = null
      throw err
    })
  return instance
}

export async function isAdmin(headers: Headers) {
  if (!authConfigured() || !headers.get('cookie')) return false
  const auth = await getAuth()
  const session = await auth.api.getSession({ headers })
  if (!session) return false
  const db = await getDb()
  const rows = await db
    .select({ id: schema.account.id })
    .from(schema.account)
    .where(
      and(
        eq(schema.account.userId, session.user.id),
        eq(schema.account.providerId, 'github'),
        eq(schema.account.accountId, ADMIN_GITHUB_ID),
      ),
    )
    .limit(1)
  return rows.length === 1
}
