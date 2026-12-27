import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import * as schema from './schema'

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>

const store = globalThis as typeof globalThis & { __kmDb?: Promise<Db> }

async function open(): Promise<Db> {
  const url = process.env.DATABASE_URL
  const localOnly = import.meta.env.DEV && process.env.PGLITE_DIR
  if (url && !localOnly) {
    const { drizzle } = await import('drizzle-orm/neon-http')
    return drizzle(url, { schema })
  }
  if (import.meta.env.DEV) {
    const [{ PGlite }, { drizzle }, { migrate }, { seedClasses }, { mkdir }] = await Promise.all([
      import('@electric-sql/pglite'),
      import('drizzle-orm/pglite'),
      import('drizzle-orm/pglite/migrator'),
      import('./seed'),
      import('node:fs/promises'),
    ])
    const dir = process.env.PGLITE_DIR ?? '.data/pglite'
    await mkdir(dir, { recursive: true })
    const db = drizzle(new PGlite(dir), { schema })
    await migrate(db, { migrationsFolder: 'drizzle' })
    await seedClasses(db)
    return db
  }
  throw new Error('DATABASE_URL is not set')
}

export function hasDb() {
  return import.meta.env.DEV || !!process.env.DATABASE_URL
}

export function getDb() {
  store.__kmDb ??= open().catch((err) => {
    store.__kmDb = undefined
    throw err
  })
  return store.__kmDb
}
