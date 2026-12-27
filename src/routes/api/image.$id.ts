import { createFileRoute } from '@tanstack/react-router'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { getDb } from '@/db/client.server'
import { images } from '@/db/schema'

export const Route = createFileRoute('/api/image/$id')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!z.uuid().safeParse(params.id).success) return new Response('Not found', { status: 404 })
        const db = await getDb()
        const row = (await db.select().from(images).where(eq(images.id, params.id))).at(0)
        if (!row) return new Response('Not found', { status: 404 })
        return new Response(Buffer.from(row.data, 'base64'), {
          headers: {
            'content-type': row.type,
            'cache-control': 'public, max-age=31536000, immutable',
            'x-content-type-options': 'nosniff',
            'content-security-policy': "default-src 'none'",
          },
        })
      },
    },
  },
})
