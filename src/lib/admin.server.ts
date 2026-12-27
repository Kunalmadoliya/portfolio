import { getRequest } from '@tanstack/react-start/server'
import { isAdmin } from './auth.server'

export function requireSameOrigin() {
  const { headers, method } = getRequest()
  if (method === 'GET') return
  const site = headers.get('sec-fetch-site')
  if (site && site !== 'same-origin') throw new Error('Not allowed')
}

export async function requireAdmin() {
  requireSameOrigin()
  if (!(await isAdmin(getRequest().headers))) throw new Error('Not allowed')
}
