// dev.to puts its own widgets into an article's HTML: link cards, an author card with a
// Follow button, and tweet iframes that rely on dev.to's scripts. None of that works or
// looks right outside dev.to, so each one is swapped for a small card of our own.
//
// Cards are built from <a> and <span> only, because some embeds sit inside a <p>.

import { PROFILE } from '@/content'

const DEVTO_USER = PROFILE.devtoUser

function escapeAttr(s: string) {
  return s.replace(/&(?!(?:[a-z]+|#\d+|#x[0-9a-f]+);)/gi, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
}

function formatDate(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** dev.to links to my own articles open the same article on this site instead. */
function localHref(url: string) {
  const m = url.match(new RegExp(`^https?://dev\\.to/${DEVTO_USER}/([a-z0-9-]+)/?$`, 'i'))
  return m ? `/blog/${m[1]}` : null
}

/** Find the element that opens at `start` and return where its matching close tag ends. */
function blockEnd(html: string, start: number, tag = 'div') {
  const re = new RegExp(`<${tag}\\b|</${tag}>`, 'gi')
  re.lastIndex = start
  let depth = 0
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[0].startsWith('</') ? -1 : 1
    if (depth === 0) return m.index + m[0].length
  }
  return -1
}

function replaceBlocks(html: string, opener: string, render: (block: string) => string) {
  let out = ''
  let from = 0
  for (let i = html.indexOf(opener); i !== -1; i = html.indexOf(opener, from)) {
    const end = blockEnd(html, i)
    if (end === -1) break
    out += html.slice(from, i) + render(html.slice(i, end))
    from = end
  }
  return out + html.slice(from)
}

function linkCard(block: string) {
  const nav = block.match(/<a href="([^"]+)"[^>]*class="crayons-story__hidden-navigation-link"[^>]*>([\s\S]*?)<\/a>/)
  if (!nav) return ''
  const url = nav[1]
  const title = nav[2].trim()
  const date = formatDate(block.match(/<time datetime="([^"]+)"/)?.[1] ?? '')
  const minutes = block.match(/(\d+)\s*min read/)?.[1]
  const cover = block.match(/data-preload-image="([^"]+)"/)?.[1]
  const local = localHref(url)
  const meta = [date, minutes && `${minutes} min read`].filter(Boolean).join(', ')
  const target = local ? '' : ' target="_blank" rel="noopener noreferrer"'

  return (
    `<a class="embed-card embed-post" href="${escapeAttr(local ?? url)}"${target}>` +
    `<span class="embed-text">` +
    `<span class="embed-title">${title}</span>` +
    (meta ? `<span class="embed-meta">${meta}</span>` : '') +
    `</span>` +
    (cover ? `<img class="embed-cover" src="${escapeAttr(cover)}" alt="" loading="lazy" decoding="async" width="1000" height="420">` : '') +
    `</a>`
  )
}

function authorCard(block: string) {
  const profile = block.match(/href="\/([\w-]+)"/)?.[1] ?? ''
  const pic = block.match(/<img src="([^"]+)"/)?.[1]
  const own = profile.toLowerCase() === DEVTO_USER.toLowerCase()
  const name = own ? 'Kunal Madoliya' : (block.match(/class="ltag__user__link" href="[^"]+">([^<]+)<\/a>/)?.[1] ?? profile).trim()
  const href = own ? '/blog' : `https://dev.to/${profile}`
  const note = own ? 'All my articles on AI and the web' : `${name} on dev.to`
  const target = own ? '' : ' target="_blank" rel="noopener noreferrer"'

  return (
    `<a class="embed-card embed-author" href="${href}"${target}>` +
    (pic ? `<img class="embed-avatar" src="${escapeAttr(pic)}" alt="" loading="lazy" decoding="async" width="48" height="48">` : '') +
    `<span class="embed-text">` +
    `<span class="embed-title">${name}</span>` +
    `<span class="embed-meta">${note}</span>` +
    `</span>` +
    `</a>`
  )
}

const X_MARK =
  '<svg class="embed-x" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>'

function tweetCards(html: string) {
  return html.replace(
    /<iframe class="tweet-embed"[^>]*src="[^"]*?id=(\d+)[^"]*"[^>]*>\s*<\/iframe>\s*(?:<script>[\s\S]*?<\/script>)?/g,
    (_all, id: string) =>
      `<a class="embed-card embed-tweet" href="https://x.com/${PROFILE.xHandle.replace(/^@/, '')}/status/${id}" target="_blank" rel="noopener noreferrer">` +
      `<span class="embed-mark">${X_MARK}</span>` +
      `<span class="embed-text">` +
      `<span class="embed-title">My post on X</span>` +
      `<span class="embed-meta">${PROFILE.xHandle}, opens on x.com</span>` +
      `</span>` +
      `</a>`,
  )
}

export function cleanDevtoHtml(html: string) {
  let out = replaceBlocks(html, '<div class="ltag__link--embedded">', linkCard)
  out = replaceBlocks(out, '<div class="ltag__user ', authorCard)
  out = tweetCards(out)
  return out
}
