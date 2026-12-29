const cache = new Map<string, { at: number; value: unknown }>()

export async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T
  try {
    const value = await load()
    cache.set(key, { at: Date.now(), value })
    return value
  } catch (err) {
    if (hit) return hit.value as T
    throw err
  }
}
