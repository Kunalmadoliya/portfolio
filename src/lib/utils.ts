import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function coverAt(cover: string, width: number) {
  return cover.replace('width=1000,height=420', `width=${width},height=${width * 0.42}`)
}

export function coverSet(cover: string) {
  if (!cover.includes('width=1000,height=420')) return undefined
  return [500, 750, 1000].map((w) => `${coverAt(cover, w)} ${w}w`).join(', ')
}
