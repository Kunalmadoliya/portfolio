import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/learn/')({
  loader: () => {
    throw redirect({ to: '/journey', statusCode: 301 })
  },
})
