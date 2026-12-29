import { clsx } from 'clsx'
import type { ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function coverAt(cover: string, width: number) {
  return cover.replace('width=1000,height=420', `width=${width},height=${width * 0.42}`)
}
