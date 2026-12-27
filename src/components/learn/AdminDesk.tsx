import { useState } from 'react'
import { TRACKS } from '@/learn'
import type { TrackSlug } from '@/learn'
import { STATE_LABEL, WORK_KINDS, WORK_NAME, classState, daysUntil, formatClassDate, istToday, whenLabel, workLabel, workState } from '@/lib/attendance'
import type { ClassRow, Mark, WorkKind, WorkRow } from '@/lib/attendance'
import { addClass, deleteClass, editClass, getAdminState, markClass, setTopic, setWork } from '@/lib/learn.functions'
import type { LearnState } from '@/lib/learn.functions'
import { cue } from '@/lib/feedback'

type Run = (optimistic: (s: LearnState) => LearnState, work: () => Promise<unknown>) => Promise<boolean>

const OTHER_MARKS: { mark: Mark; label: string }[] = [
  { mark: 'recording', label: 'Recording' },
  { mark: 'missed', label: 'Missed' },
  { mark: 'off', label: 'No class' },
]

export function AdminDesk({ initial, links }: { initial: LearnState; links: { url: string; title: string }[] }) {
  const [state, setState] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const [showAll, setShowAll] = useState(false)

  const refresh = async () => {
    const next = await getAdminState()
    if (next.access !== 'admin') throw new Error('You’ve been signed out. Reload and sign in again.')
    setState(next.state)
  }

  const run: Run = async (optimistic, work) => {
    setError(null)
    setState(optimistic)
    let ok = true
    try {
      await work()
    } catch (e) {
      ok = false
      setError(e instanceof Error ? `Not saved: ${e.message}` : 'Not saved. Try again.')
    }
    await refresh().catch((e: unknown) => {
      if (ok) setError(e instanceof Error ? e.message : 'Couldn’t refresh the list.')
    })
    return ok
  }

  const { classes, now } = state
  const due = classes.filter((c) => daysUntil(c.date, now) <= 0).reverse()
  const ahead = classes.filter((c) => daysUntil(c.date, now) > 0)

  return (
    <>
      <p role="alert" className="admin-error">
        {error}
      </p>

      <datalist id="own-posts">
        {links.map((l) => (
          <option key={l.url} value={l.url}>
            {l.title}
          </option>
        ))}
      </datalist>

      <section aria-labelledby="due-title" className="learn-block">
        <div className="learn-block-head">
          <h2 id="due-title">Classes so far</h2>
        </div>
        {due.length === 0 ? (
          <p className="learn-rule">No classes yet. The first one shows up here on its day.</p>
        ) : (
          <ul className="desk">
            {due.map((c) => (
              <DeskRow key={c.id} row={c} work={state.work.filter((w) => w.classId === c.id)} now={now} run={run} />
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="ahead-title" className="learn-block">
        <div className="learn-block-head">
          <h2 id="ahead-title">Coming up</h2>
        </div>
        <ul className="desk">
          {(showAll ? ahead : ahead.slice(0, 4)).map((c) => (
            <DeskRow key={c.id} row={c} work={[]} now={now} run={run} />
          ))}
        </ul>
        {!showAll && ahead.length > 4 && (
          <button type="button" className="btn more-btn" onClick={() => setShowAll(true)}>
            Show all {ahead.length}
          </button>
        )}
        <AddClass today={istToday(now)} run={run} />
      </section>

      <Topics done={new Set(state.done)} run={run} />
    </>
  )
}

function DeskRow({ row, work, now, run }: { row: ClassRow; work: WorkRow[]; now: number; run: Run }) {
  const [editing, setEditing] = useState(false)
  const [open, setOpen] = useState<WorkKind | null>(null)
  const state = classState(row, now)
  const future = daysUntil(row.date, now) > 0

  const mark = (status: Mark | null) => {
    cue(status ? 'toggle' : 'toggleOff')
    void run(
      (s) => ({ ...s, classes: s.classes.map((c) => (c.id === row.id ? { ...c, status } : c)) }),
      () => markClass({ data: { id: row.id, status } }),
    )
  }

  return (
    <li className={`desk-row is-${state}`}>
      <div className="desk-id">
        <span className="desk-title">{row.title}</span>
        <span className="desk-date">
          {TRACKS.find((t) => t.slug === row.track)?.name}, {formatClassDate(row.date)}, {whenLabel(row.date, now)}
        </span>
      </div>

      {!future && (
        <label className="desk-check" data-hover>
          <input type="checkbox" checked={row.status === 'live'} onChange={(e) => mark(e.target.checked ? 'live' : null)} />
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
            <rect x="2" y="2" width="20" height="20" rx="6" />
            <path d="M7 12.5 10.5 16 17 8.5" pathLength="1" />
          </svg>
          I attended live
        </label>
      )}

      <div className="desk-marks" role="group" aria-label={`Other options for ${row.title}`}>
        {OTHER_MARKS.filter((m) => !future || m.mark === 'off').map((m) => (
          <button
            key={m.mark}
            type="button"
            className="tag"
            data-cue="none"
            aria-pressed={row.status === m.mark}
            onClick={() => mark(row.status === m.mark ? null : m.mark)}
          >
            {m.label}
          </button>
        ))}
        <button type="button" className="tag" aria-expanded={editing} onClick={() => setEditing(!editing)}>
          Edit
        </button>
      </div>

      {!future && row.status !== 'off' && (
        <div className="desk-work" role="group" aria-label={`What I made after ${row.title}`}>
          {WORK_KINDS.map((kind) => {
            const s = workState(row, kind, work.find((w) => w.kind === kind), now)
            return (
              <button key={kind} type="button" className={`work-btn work-${s}`} aria-expanded={open === kind} onClick={() => setOpen(open === kind ? null : kind)}>
                <b>{WORK_NAME[kind]}</b> {workLabel(kind, s)}
              </button>
            )
          })}
        </div>
      )}
      {open && <WorkForm key={open} row={row} kind={open} item={work.find((w) => w.kind === open)} run={run} close={() => setOpen(null)} />}

      {state === 'missed' && !row.status && <p className="desk-note">{STATE_LABEL.missed} automatically, because it wasn’t ticked in time.</p>}
      {editing && <EditClass row={row} run={run} close={() => setEditing(false)} />}
    </li>
  )
}

function WorkForm({ row, kind, item, run, close }: { row: ClassRow; kind: WorkKind; item?: WorkRow; run: Run; close: () => void }) {
  const [url, setUrl] = useState(item?.url ?? '')
  const save = (next: WorkRow['state'] | null) => {
    cue(next ? 'toggle' : 'toggleOff')
    const link = next === 'done' ? url.trim() : ''
    void run(
      (s) => {
        const rest = s.work.filter((w) => !(w.classId === row.id && w.kind === kind))
        return { ...s, work: next ? [...rest, { classId: row.id, kind, state: next, url: link || null }] : rest }
      },
      () => setWork({ data: { id: row.id, kind, state: next, url: link } }),
    ).then((ok) => ok && close())
  }
  return (
    <form
      className="desk-form"
      onSubmit={(e) => {
        e.preventDefault()
        save('done')
      }}
    >
      <label className="desk-link">
        Link to the {WORK_NAME[kind].toLowerCase()}, if there is one
        <input value={url} list="own-posts" placeholder="https:// or pick one of your posts" onChange={(e) => setUrl(e.target.value)} />
      </label>
      <button type="submit" className="btn btn-solid">
        Mark as done
      </button>
      <button type="button" className="btn" onClick={() => save('none')}>
        {workLabel(kind, 'none')}
      </button>
      {item && (
        <button type="button" className="btn" onClick={() => save(null)}>
          Clear
        </button>
      )}
    </form>
  )
}

function EditClass({ row, run, close }: { row: ClassRow; run: Run; close: () => void }) {
  const [title, setTitle] = useState(row.title)
  const [date, setDate] = useState(row.date)
  const [sure, setSure] = useState(false)
  return (
    <form
      className="desk-form"
      onSubmit={(e) => {
        e.preventDefault()
        void run(
          (s) => ({ ...s, classes: s.classes.map((c) => (c.id === row.id ? { ...c, title, date } : c)) }),
          () => editClass({ data: { id: row.id, title, date } }),
        ).then((ok) => ok && close())
      }}
    >
      <label>
        Title
        <input value={title} maxLength={120} required onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        Date
        <input type="date" value={date} required onChange={(e) => setDate(e.target.value)} />
      </label>
      <button type="submit" className="btn btn-solid">
        Save
      </button>
      <button
        type="button"
        className="btn"
        onClick={() => {
          if (!sure) return setSure(true)
          void run(
            (s) => ({ ...s, classes: s.classes.filter((c) => c.id !== row.id) }),
            () => deleteClass({ data: { id: row.id } }),
          )
        }}
      >
        {sure ? 'Yes, delete it' : 'Delete'}
      </button>
    </form>
  )
}

function AddClass({ today, run }: { today: string; run: Run }) {
  const [track, setTrack] = useState<TrackSlug>('system-design')
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(today)
  return (
    <form
      className="desk-form desk-add"
      onSubmit={(e) => {
        e.preventDefault()
        void run(
          (s) => s,
          () => addClass({ data: { track, title, date } }),
        ).then((ok) => ok && setTitle(''))
      }}
    >
      <label>
        Subject
        <select value={track} onChange={(e) => setTrack(e.target.value as TrackSlug)}>
          {TRACKS.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Class title
        <input value={title} maxLength={120} required onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        Date
        <input type="date" value={date} required onChange={(e) => setDate(e.target.value)} />
      </label>
      <button type="submit" className="btn btn-solid">
        Add class
      </button>
    </form>
  )
}

function Topics({ done, run }: { done: Set<string>; run: Run }) {
  const [slug, setSlug] = useState<TrackSlug>('sde')
  const track = TRACKS.find((t) => t.slug === slug)!
  return (
    <section aria-labelledby="topics-title" className="learn-block">
      <div className="learn-block-head">
        <h2 id="topics-title">Topics finished</h2>
        <div className="tags" role="group" aria-label="Subject">
          {TRACKS.map((t) => (
            <button key={t.slug} type="button" className="tag" aria-pressed={t.slug === slug} onClick={() => setSlug(t.slug)}>
              {t.name}
            </button>
          ))}
        </div>
      </div>
      <div className="topic-desk">
        {track.modules.map((m) => (
          <fieldset key={m.slug}>
            <legend>{m.name}</legend>
            {m.topics.map((t) => (
              <label key={t.id}>
                <input
                  type="checkbox"
                  checked={done.has(t.id)}
                  onChange={(e) => {
                    const next = e.target.checked
                    cue(next ? 'toggle' : 'toggleOff')
                    void run(
                      (s) => ({ ...s, done: next ? [...s.done, t.id] : s.done.filter((x) => x !== t.id) }),
                      () => setTopic({ data: { id: t.id, done: next } }),
                    )
                  }}
                />
                {t.name}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </section>
  )
}
