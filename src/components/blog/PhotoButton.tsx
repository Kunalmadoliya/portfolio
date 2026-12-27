import { useRef, useState } from 'react'
import { sendImage } from '@/lib/imageUpload'

export function PhotoButton({ label, className = 'tag', onDone, onError }: { label: string; className?: string; onDone: (url: string) => void; onError: (message: string) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  return (
    <>
      <button type="button" className={className} disabled={busy} onClick={() => input.current?.click()}>
        {busy ? 'Uploading' : label}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (!file) return
          setBusy(true)
          try {
            onDone((await sendImage(file)).url)
          } catch (err) {
            onError(err instanceof Error ? err.message : 'The photo didn’t upload. Try again.')
          } finally {
            setBusy(false)
          }
        }}
      />
    </>
  )
}
