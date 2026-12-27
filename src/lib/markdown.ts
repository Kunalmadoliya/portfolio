import { Marked } from 'marked'
import { parseBody } from './blocks'
import type { Block } from './blocks'

export type Segment = { type: 'html'; html: string } | Block

function escape(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function safeUrl(href: string) {
  const compact = Array.from(href)
    .filter((c) => c.charCodeAt(0) > 32)
    .join('')
  return /^(https?:|mailto:|\/(?!\/)|#)/i.test(compact) ? href : null
}

const marked = new Marked({
  gfm: true,
  renderer: {
    html: ({ text }) => escape(text),
    link({ href, title, tokens }) {
      const label = this.parser.parseInline(tokens)
      const url = safeUrl(href)
      if (!url) return label
      const outside = /^https?:/i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : ''
      return `<a href="${escape(url)}"${title ? ` title="${escape(title)}"` : ''}${outside}>${label}</a>`
    },
    image({ href, text }) {
      const url = safeUrl(href)
      return url ? `<img src="${escape(url)}" alt="${escape(text)}" loading="lazy" decoding="async">` : escape(text)
    },
  },
})

export function renderBody(body: string): { segments: Segment[]; errors: string[] } {
  const { parts, errors } = parseBody(body)
  return {
    errors,
    segments: parts.map((p) => (p.type === 'md' ? { type: 'html', html: marked.parse(p.text, { async: false }) } : p)),
  }
}
