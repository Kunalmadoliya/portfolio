import { describe, expect, it } from 'vitest'
import { blockSource, devtoCopy, parseBody, slugFrom, withBlockIds } from '@/lib/blocks'
import { renderBody } from '@/lib/markdown'

const quiz = '```quiz id=a1\nWhat is 404?\n- [ ] Crash\n- [x] Not found\n> The page is missing.\n```'
const poll = '```poll id=b1\nPick a database\n- Postgres\n- MySQL\n```'

describe('blocks', () => {
  it('reads text, quizzes and polls in order', () => {
    const { parts, errors } = parseBody(`Hello\n\n${quiz}\n\nMore\n\n${poll}`)
    expect(errors).toEqual([])
    expect(parts.map((p) => p.type)).toEqual(['md', 'quiz', 'md', 'poll'])
    expect(parts[1]).toMatchObject({ id: 'a1', question: 'What is 404?', options: ['Crash', 'Not found'], answer: 1, why: 'The page is missing.' })
  })
  it('leaves a quiz shown inside a longer code fence alone', () => {
    const { parts } = parseBody('````md\n' + quiz + '\n````')
    expect(parts.map((p) => p.type)).toEqual(['md'])
    expect(withBlockIds('````md\n```quiz\n````')).toBe('````md\n```quiz\n````')
  })
  it.each([
    ['no correct option', '```quiz\nQ\n- a\n- b\n```', /exactly one/],
    ['two correct options', '```quiz\nQ\n- [x] a\n- [x] b\n```', /exactly one/],
    ['one option', '```poll\nQ\n- a\n```', /at least two/],
    ['repeated options', '```poll\nQ\n- a\n- a\n```', /the same/],
    ['no closing line', '```poll\nQ\n- a\n- b', /closing/],
    ['a reused id', `${poll}\n\n${poll}`, /already used/],
  ])('explains %s', (_, body, message) => {
    expect(parseBody(body).errors.join()).toMatch(message)
  })
  it('gives new blocks an id once', () => {
    const once = withBlockIds('```poll\nQ\n- a\n- b\n```', () => 'zz')
    expect(once).toContain('```poll id=zz')
    expect(withBlockIds(once, () => 'other')).toBe(once)
  })
  it('writes a block it can read back', () => {
    const source = blockSource({ type: 'quiz', question: 'Q?', options: ['a', 'b'], answer: 1, why: 'since' })
    expect(parseBody(source).parts[0]).toMatchObject({ question: 'Q?', options: ['a', 'b'], answer: 1, why: 'since' })
  })
  it('keeps a photo with its question, and refuses unsafe ones', () => {
    const source = blockSource({ type: 'quiz', question: 'What is this?', options: ['a', 'b'], answer: 0, why: '', image: { src: '/api/image/x1', alt: 'A [big] cat' } })
    expect(parseBody(source).parts[0]).toMatchObject({ question: 'What is this?', image: { src: '/api/image/x1', alt: 'A  big  cat' } })
    expect(parseBody('```quiz\nQ\n![x](javascript:1)\n- [x] a\n- b\n```').errors.join()).toMatch(/https/)
    expect(parseBody('```quiz\nQ\n![x](//evil.example/a.png)\n- [x] a\n- b\n```').errors.join()).toMatch(/https/)
  })
  it('makes clean links', () => {
    expect(slugFrom('What’s new in RAG? (2027)')).toBe('whats-new-in-rag-2027')
  })
  it('points the dev.to copy back here', () => {
    const copy = devtoCopy({ title: 'A "b"', tags: ['ai'], cover: '', body: `Hi\n\n${quiz}` }, 'https://x.y/blog/a')
    expect(copy).toContain('canonical_url: https://x.y/blog/a')
    expect(copy).toContain('[Answer it on my site](https://x.y/blog/a)')
    expect(copy).not.toContain('[x]')
  })
})

describe('markdown', () => {
  it('drops scripts and unsafe links', () => {
    const { segments } = renderBody('<script>alert(1)</script>\n\n[x](javascript:alert(1)) [y](java\tscript:alert(1)) ![z](data:text/html,1) [ok](https://a.b)')
    const html = segments.map((s) => (s.type === 'html' ? s.html : '')).join('')
    expect(html).not.toMatch(/<script|href="java|src="data/i)
    expect(html).toContain('href="https://a.b"')
  })
})
