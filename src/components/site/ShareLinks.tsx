import { useState } from 'react'
import { useRouterState } from '@tanstack/react-router'
import { SITE_URL } from '@/lib/site'

/** Plain share links: no third-party scripts, works without JavaScript except "Copy link". */
export function ShareLinks({ label = 'Share', text }: { label?: string; text?: string }) {
  const path = useRouterState({ select: (s) => s.location.pathname })
  const url = `${SITE_URL}${path === '/' ? '/' : path}`
  const [copied, setCopied] = useState(false)
  const enc = encodeURIComponent

  return (
    <div className="share" role="group" aria-label={label}>
      <span className="share-label">{label}</span>
      <a
        href={`https://x.com/intent/post?url=${enc(url)}${text ? `&text=${enc(text)}` : ''}&via=Kunalmadoliya`}
        target="_blank"
        rel="noopener noreferrer"
        data-hover
      >
        X
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        data-hover
      >
        LinkedIn
      </a>
      <a href={`https://wa.me/?text=${enc(text ? `${text} ${url}` : url)}`} target="_blank" rel="noopener noreferrer" data-hover>
        WhatsApp
      </a>
      <button
        type="button"
        data-hover
        onClick={() => {
          navigator.clipboard?.writeText(url).then(() => {
            setCopied(true)
            window.setTimeout(() => setCopied(false), 1600)
          })
        }}
      >
        <span aria-live="polite">{copied ? 'Copied' : 'Copy link'}</span>
      </button>
    </div>
  )
}
