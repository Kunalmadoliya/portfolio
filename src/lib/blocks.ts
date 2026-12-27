export type BlockImage = { src: string; alt: string }
export type QuizBlock = { type: 'quiz'; id: string; question: string; image: BlockImage | null; options: string[]; answer: number; why: string }
export type PollBlock = { type: 'poll'; id: string; question: string; image: BlockImage | null; options: string[] }
export type Block = QuizBlock | PollBlock
export type Part = { type: 'md'; text: string } | Block

const OPEN = /^```(quiz|poll)(?:[ \t]+id=([a-z0-9]+))?[ \t]*$/
const IMAGE = /^\s*!\[([^\]]*)\]\(\s*(\S+?)\s*\)\s*$/
const FENCE = /^ {0,3}(`{3,}|~{3,})/

type Raw = { type: 'md'; text: string } | { type: 'quiz' | 'poll'; id: string; lines: string[]; closed: boolean }

function split(body: string): Raw[] {
  const out: Raw[] = []
  let text: string[] = []
  let fence: string | null = null
  let block: Extract<Raw, { lines: string[] }> | null = null
  const flush = () => {
    if (text.some((l) => l.trim())) out.push({ type: 'md', text: text.join('\n') })
    text = []
  }
  for (const line of body.replace(/\r\n/g, '\n').split('\n')) {
    if (block) {
      if (/^```[ \t]*$/.test(line)) {
        block.closed = true
        block = null
      } else block.lines.push(line)
      continue
    }
    if (fence) {
      const close = line.trim()
      if (close.startsWith(fence) && close.replaceAll(fence[0], '') === '') fence = null
      text.push(line)
      continue
    }
    const open = OPEN.exec(line)
    if (open) {
      flush()
      block = { type: open[1] as 'quiz' | 'poll', id: open.at(2) ?? '', lines: [], closed: false }
      out.push(block)
      continue
    }
    fence = FENCE.exec(line)?.[1] ?? null
    text.push(line)
  }
  flush()
  return out
}

export function parseBody(body: string): { parts: Part[]; errors: string[] } {
  const parts: Part[] = []
  const errors: string[] = []
  const ids = new Set<string>()
  let n = 0
  for (const raw of split(body)) {
    if (raw.type === 'md') {
      parts.push(raw)
      continue
    }
    n++
    const question: string[] = []
    const options: string[] = []
    const why: string[] = []
    const correct: number[] = []
    let image: BlockImage | null = null
    let badImage = false
    for (const line of raw.lines) {
      const picture = IMAGE.exec(line)
      if (picture) {
        if (/^(https:\/\/|\/(?!\/))/i.test(picture[2])) image = { src: picture[2], alt: picture[1].trim() }
        else badImage = true
        continue
      }
      const option = /^\s*[-*]\s+(?:\[([ xX])\]\s*)?(.+)$/.exec(line)
      if (option) {
        if (option.at(1)?.toLowerCase() === 'x') correct.push(options.length)
        options.push(option[2].trim())
      } else if (/^\s*>/.test(line)) why.push(line.replace(/^\s*>\s?/, ''))
      else if (line.trim()) question.push(line.trim())
    }
    const name = question.length ? `“${question.join(' ').slice(0, 40)}”` : `number ${n}`
    const fail = (msg: string) => errors.push(`${raw.type === 'quiz' ? 'Quiz' : 'Poll'} ${name}: ${msg}`)
    const before = errors.length
    if (!raw.closed) fail('add a closing ``` line.')
    if (!question.length) fail('write the question on the first line.')
    if (badImage) fail('the photo needs an https link.')
    if (options.length < 2) fail('add at least two options.')
    if (options.length > 8) fail('use eight options or fewer.')
    if (options.some((o) => o.length > 200)) fail('keep each option under 200 characters.')
    if (new Set(options).size !== options.length) fail('two options are the same.')
    if (raw.id && ids.has(raw.id)) fail('its id is already used in this post. Delete the id and save again.')
    if (raw.type === 'quiz' && correct.length !== 1) fail('mark exactly one option as correct with [x].')
    ids.add(raw.id)
    if (errors.length > before) continue
    const base = { id: raw.id || `new${n}`, question: question.join(' '), image, options }
    parts.push(
      raw.type === 'quiz' ? { type: 'quiz', ...base, answer: correct[0], why: why.join(' ').trim() } : { type: 'poll', ...base },
    )
  }
  return { parts, errors }
}

export function newBlockId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => (b % 36).toString(36)).join('')
}

export function withBlockIds(body: string, makeId = newBlockId) {
  let fence: string | null = null
  let inBlock = false
  return body
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      if (inBlock) {
        if (/^```[ \t]*$/.test(line)) inBlock = false
        return line
      }
      if (fence) {
        const close = line.trim()
        if (close.startsWith(fence) && close.replaceAll(fence[0], '') === '') fence = null
        return line
      }
      const open = OPEN.exec(line)
      if (open) {
        inBlock = true
        return open.at(2) ? line : `\`\`\`${open[1]} id=${makeId()}`
      }
      fence = FENCE.exec(line)?.[1] ?? null
      return line
    })
    .join('\n')
}

export function blockSource(b: { type: 'quiz' | 'poll'; question: string; options: string[]; answer: number; why: string; image?: BlockImage | null }) {
  const lines = b.options.map((o, i) => (b.type === 'quiz' ? `- [${i === b.answer ? 'x' : ' '}] ${o}` : `- ${o}`))
  if (b.type === 'quiz' && b.why.trim()) lines.push(`> ${b.why.trim()}`)
  return ['```' + b.type + ` id=${newBlockId()}`, b.question.trim(), ...(b.image ? [`![${b.image.alt.replace(/[[\]\n]/g, ' ').trim()}](${b.image.src})`] : []), ...lines, '```'].join('\n')
}

export function readingMinutes(body: string) {
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220))
}

export function slugFrom(title: string) {
  return title
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
    .replace(/-$/, '')
}

export function devtoCopy(post: { title: string; tags: string[]; cover: string; body: string }, url: string) {
  const { origin } = new URL(url)
  const body = parseBody(post.body)
    .parts.map((p) =>
      p.type === 'md' ? p.text.trim().replaceAll('](/api/image/', `](${origin}/api/image/`) : `> **${p.type === 'quiz' ? 'Quiz' : 'Poll'}:** ${p.question} [Answer it on my site](${url})`,
    )
    .join('\n\n')
  const front = [
    '---',
    `title: ${JSON.stringify(post.title)}`,
    'published: false',
    `tags: ${post.tags.join(', ')}`,
    `canonical_url: ${url}`,
    ...(post.cover ? [`cover_image: ${post.cover.startsWith('/') ? origin + post.cover : post.cover}`] : []),
    '---',
  ]
  return `${front.join('\n')}\n\n${body}\n`
}
