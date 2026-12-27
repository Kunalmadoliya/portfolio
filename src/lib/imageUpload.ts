import { uploadImage } from '@/lib/posts.functions'

const MAX_SIDE = 1400

const toBlob = (canvas: HTMLCanvasElement, type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.82))

const toBase64 = (blob: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader()
    reader.onload = () => done(String(reader.result).split(',')[1])
    reader.onerror = () => fail(new Error('The photo couldn’t be read'))
    reader.readAsDataURL(blob)
  })

export async function sendImage(file: File) {
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) throw new Error('That file isn’t a photo the browser can open. Use a JPG, PNG or WebP.')
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const draw = canvas.getContext('2d')
  if (!draw) throw new Error('The photo couldn’t be prepared')
  draw.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  let blob = await toBlob(canvas, 'image/webp')
  if (blob?.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg')
  if (!blob) throw new Error('The photo couldn’t be prepared')
  return uploadImage({ data: { type: blob.type as 'image/webp' | 'image/jpeg', data: await toBase64(blob) } })
}
