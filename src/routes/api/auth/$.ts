import { createFileRoute } from '@tanstack/react-router'
import { authConfigured, getAuth } from '@/lib/auth.server'

async function handle({ request }: { request: Request }) {
  if (!authConfigured()) return new Response('Sign-in is not set up', { status: 503 })
  const auth = await getAuth()
  return auth.handler(request)
}

export const Route = createFileRoute('/api/auth/$')({
  server: { handlers: { GET: handle, POST: handle } },
})
