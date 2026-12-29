import { getCookie, setCookie } from '@tanstack/react-start/server'
import { z } from 'zod'

const VOTER = 'km_voter'

export function readVoter() {
  const value = getCookie(VOTER)
  return value && z.uuid().safeParse(value).success ? value : null
}

export function ensureVoter() {
  const known = readVoter()
  if (known) return known
  const voter = crypto.randomUUID()
  setCookie(VOTER, voter, {
    httpOnly: true,
    sameSite: 'lax',
    secure: !import.meta.env.DEV,
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
  return voter
}
