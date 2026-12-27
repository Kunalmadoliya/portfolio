import { drizzle } from 'drizzle-orm/neon-http'
import { migrate } from 'drizzle-orm/neon-http/migrator'
import * as schema from '../src/db/schema.ts'
import { seedClasses } from '../src/db/seed.ts'

const url = process.env.DATABASE_URL
if (!url) {
  console.error('DATABASE_URL is missing. Add it to .env first.')
  process.exit(1)
}

const db = drizzle(url, { schema })
await migrate(db, { migrationsFolder: 'drizzle' })
const added = await seedClasses(db)
console.log(added ? `Tables ready, ${added} classes added.` : 'Tables ready, classes were already there.')
