import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core'
import { cohortClasses } from '../learn.ts'
import * as schema from './schema.ts'

export async function seedClasses(db: PgDatabase<PgQueryResultHKT, typeof schema>) {
  const existing = await db.select({ id: schema.classes.id }).from(schema.classes).limit(1)
  if (existing.length) return 0
  const rows = cohortClasses()
  await db.insert(schema.classes).values(rows).onConflictDoNothing()
  return rows.length
}
