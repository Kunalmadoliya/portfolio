import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { PostBody } from './PostBody'
import { BlockForm } from './BlockForm'
import { PhotoButton } from './PhotoButton'
import { devtoCopy, readingMinutes, slugFrom } from '@/lib/blocks'
import { renderBody } from '@/lib/markdown'
import { deletePost, savePost, setPublished } from '@/lib/posts.functions'
import type { PostRow } from '@/lib/posts.functions'
import { SITE_URL } from '@/lib/site'

type Draft = { title: string; slug: string; description: string; tags: string; cover: string; body: string }

const EMPTY: Draft = { title: '', slug: '', description: '', tags: '', cover: '', body: '' }

const toDraft = (p: PostRow | null): Draft =>
  p ? { title: p.title, slug: p.slug, description: p.description, tags: p.tags.join(', '), cover: p.cover, body: p.body } : EMPTY

const tagList = (s: string) => [
  ...new Set(
    s
      .split(/[\s,]+/)
      .map((t) => t.replace(/^#/, '').toLowerCase())
      .filter(Boolean),
  ),
]

const message = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong. Try again.')

export function Editor({ initial }: { initial: PostRow | null }) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState(() => toDraft(initial))
  const [saved, setSaved] = useState(() => toDraft(initial))
  const [meta, setMeta] = useState<{ id: string | null; status: PostRow['status'] }>({ id: initial?.id ?? null, status: initial?.status ?? 'draft' })
  const [ownSlug, setOwnSlug] = useState(!!initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [adding, setAdding] = useState<'quiz' | 'poll' | null>(null)
  const [view, setView] = useState<'write' | 'preview'>('write')
  const [sure, setSure] = useState(false)
  const area = useRef<HTMLTextAreaElement>(null)
  const latest = useRef(draft)
  const running = useRef<Promise<PostRow | null> | null>(null)
  latest.current = draft

  const live = meta.status === 'published'
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved)
  const body = useDeferredValue(draft.body)
  const { segments, errors } = useMemo(() => renderBody(body), [body])

  const set = (patch: Partial<Draft>) => {
    setNote('')
    setDraft((d) => {
      const next = { ...d, ...patch }
      if (patch.title !== undefined && !ownSlug) next.slug = slugFrom(patch.title)
      return next
    })
  }

  const save = useCallback(async (): Promise<PostRow | null> => {
    if (running.current) await running.current
    const sent = latest.current
    const work = (async () => {
      setBusy(true)
      setError(null)
      try {
        const row = await savePost({
          data: { id: meta.id, title: sent.title, slug: sent.slug, description: sent.description, tags: tagList(sent.tags), cover: sent.cover.trim(), body: sent.body },
        })
        const clean = toDraft(row)
        const untouched = JSON.stringify(latest.current) === JSON.stringify(sent)
        setSaved(untouched ? clean : sent)
        if (untouched) setDraft(clean)
        setMeta({ id: row.id, status: row.status })
        setOwnSlug(true)
        setNote(`Saved at ${new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`)
        return row
      } catch (e) {
        setError(message(e))
        return null
      } finally {
        setBusy(false)
      }
    })()
    running.current = work
    const row = await work
    running.current = null
    if (row && !meta.id) History.prototype.replaceState.call(window.history, window.history.state, '', `/logintheblog/write/${row.id}`)
    return row
  }, [meta.id])

  useEffect(() => {
    if (!dirty || live || busy || error || !draft.title.trim() || !draft.slug) return
    const t = window.setTimeout(() => void save(), 2500)
    return () => window.clearTimeout(t)
  }, [draft, dirty, live, busy, error, save])

  useEffect(() => {
    if (!dirty) return
    const stop = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', stop)
    return () => window.removeEventListener('beforeunload', stop)
  }, [dirty])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        void save()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [save])

  const insert = (make: (selected: string) => string) => {
    const el = area.current
    if (!el) return
    const { selectionStart: a, selectionEnd: b } = el
    const text = make(draft.body.slice(a, b))
    set({ body: draft.body.slice(0, a) + text + draft.body.slice(b) })
    window.requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(a + text.length, a + text.length)
    })
  }

  const insertBlock = (source: string) => {
    if (adding === 'quiz') {
      const text = draft.body.trimEnd()
      set({ body: `${text}${text ? '\n\n' : ''}${source}\n` })
      setAdding(null)
      return
    }
    const at = area.current?.selectionEnd ?? draft.body.length
    const lineEnd = draft.body.indexOf('\n', at)
    const cut = lineEnd === -1 ? draft.body.length : lineEnd
    const before = draft.body.slice(0, cut).trimEnd()
    const after = draft.body.slice(cut).trimStart()
    set({ body: `${before}${before ? '\n\n' : ''}${source}\n${after ? `\n${after}` : ''}` })
    setAdding(null)
  }

  const publish = async (published: boolean) => {
    const row = dirty || !meta.id ? await save() : { id: meta.id }
    if (!row) return
    setBusy(true)
    try {
      const next = await setPublished({ data: { id: row.id, published } })
      setMeta({ id: next.id, status: next.status })
      setNote(published ? 'Published. The post is live now, and the blog list catches up in a few minutes.' : 'Back to draft. Copies of the page can stay up for a few minutes.')
    } catch (e) {
      setError(message(e))
    } finally {
      setBusy(false)
    }
  }

  const copyForDevto = async () => {
    try {
      await navigator.clipboard.writeText(devtoCopy({ ...draft, tags: tagList(draft.tags) }, `${SITE_URL}/blog/${draft.slug}`))
      setNote('Copied. Paste it into the dev.to editor.')
    } catch {
      setError('The browser didn’t allow copying.')
    }
  }

  return (
    <div className="editor">
      <div className="editor-bar">
        <Link to="/logintheblog" className="editor-back">
          All posts
        </Link>
        <span className={`editor-status${live ? ' is-live' : ''}`}>{live ? 'Live' : 'Draft'}</span>
        <span className="editor-note" role="status">
          {busy ? 'Saving' : dirty ? 'Unsaved changes' : note}
        </span>
        <div className="editor-actions">
          {live && (
            <a className="btn" href={`/blog/${saved.slug}`} target="_blank" rel="noopener noreferrer">
              View post
            </a>
          )}
          <button type="button" className="btn" disabled={busy} onClick={() => void save()}>
            Save
          </button>
          <button type="button" className={live ? 'btn' : 'btn btn-solid'} disabled={busy} onClick={() => void publish(!live)}>
            {live ? 'Unpublish' : 'Publish'}
          </button>
        </div>
      </div>

      <p role="alert" className="admin-error">
        {error}
      </p>

      <div className="editor-fields">
        <label className="field-wide field-title">
          <span className="sr-only">Title</span>
          <input placeholder="Give it a title" value={draft.title} maxLength={140} onChange={(e) => set({ title: e.target.value })} />
        </label>
        <label className="field-wide field-desc">
          <span className="sr-only">Description</span>
          <input value={draft.description} maxLength={300} placeholder="One or two lines, shown in the blog list and on Google" onChange={(e) => set({ description: e.target.value })} />
        </label>
        <label>
          Link: /blog/
          <input
            value={draft.slug}
            maxLength={100}
            disabled={live}
            onChange={(e) => {
              setOwnSlug(true)
              setNote('')
              setDraft((d) => ({ ...d, slug: e.target.value }))
            }}
          />
        </label>
        <label>
          Tags, up to four
          <input value={draft.tags} placeholder="ai, rag" onChange={(e) => set({ tags: e.target.value })} />
        </label>
        <div className="field-cover">
          <label>
            Cover photo
            <input value={draft.cover} placeholder="https:// or upload one" onChange={(e) => set({ cover: e.target.value })} />
          </label>
          <PhotoButton label="Upload" className="work-btn" onDone={(url) => set({ cover: url })} onError={setError} />
        </div>
      </div>

      <div className="editor-tools" role="toolbar" aria-label="Insert">
        <button type="button" className="tag" onClick={() => insert((s) => `\n## ${s || 'Heading'}\n`)}>
          Heading
        </button>
        <button type="button" className="tag" onClick={() => insert((s) => `**${s || 'bold'}**`)}>
          Bold
        </button>
        <button type="button" className="tag" onClick={() => insert((s) => `[${s || 'text'}](https://)`)}>
          Link
        </button>
        <button type="button" className="tag" onClick={() => insert((s) => `\n\`\`\`js\n${s}\n\`\`\`\n`)}>
          Code
        </button>
        <PhotoButton label="Photo" onDone={(url) => insert((s) => `\n![${s || 'What the photo shows'}](${url})\n`)} onError={setError} />
        <button type="button" className="tag tag-strong" aria-expanded={adding === 'quiz'} onClick={() => setAdding(adding === 'quiz' ? null : 'quiz')}>
          Add quiz question
        </button>
        <button type="button" className="tag tag-strong" aria-expanded={adding === 'poll'} onClick={() => setAdding(adding === 'poll' ? null : 'poll')}>
          Add poll
        </button>
        <div className="editor-view" role="group" aria-label="Show">
          <button type="button" className="tag" aria-pressed={view === 'write'} onClick={() => setView('write')}>
            Write
          </button>
          <button type="button" className="tag" aria-pressed={view === 'preview'} onClick={() => setView('preview')}>
            Preview
          </button>
        </div>
      </div>

      {adding && <BlockForm key={adding} type={adding} onInsert={insertBlock} onCancel={() => setAdding(null)} />}

      {errors.length > 0 && (
        <ul className="editor-problems">
          {errors.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}

      <div className={`editor-panes show-${view}`}>
        <textarea
          ref={area}
          className="editor-area"
          aria-label="Post, in Markdown"
          value={draft.body}
          spellCheck
          placeholder="Write in Markdown. Polls go in at the cursor. Quiz questions are asked together at the end of the post."
          onChange={(e) => set({ body: e.target.value })}
        />
        <div className="editor-preview" aria-label="Preview" role="region">
          <p className="post-meta">
            <span>{readingMinutes(body)} min read</span>
          </p>
          <h1 className="post-h1">{draft.title || 'Untitled'}</h1>
          {segments.length > 0 && <PostBody key={JSON.stringify(segments.filter((s) => s.type === 'quiz'))} postId="preview" segments={segments} title={draft.title} url={SITE_URL} preview />}
        </div>
      </div>

      <div className="editor-foot">
        <button type="button" className="btn" disabled={!draft.title || !draft.slug} onClick={() => void copyForDevto()}>
          Copy for dev.to
        </button>
        {meta.id && (
          <button
            type="button"
            className="btn"
            disabled={busy}
            onClick={async () => {
              if (!sure) return setSure(true)
              try {
                await deletePost({ data: { id: meta.id! } })
                setSaved(draft)
                await navigate({ to: '/logintheblog' })
              } catch (e) {
                setError(message(e))
              }
            }}
          >
            {sure ? 'Yes, delete the post and its answers' : 'Delete post'}
          </button>
        )}
      </div>
    </div>
  )
}
