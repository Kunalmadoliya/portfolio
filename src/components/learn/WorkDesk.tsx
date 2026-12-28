import { useState } from 'react'
import { WORK_KINDS, WORK_NAME, daysUntil, formatClassDate, istToday } from '@/lib/attendance'
import type { WorkKind } from '@/lib/attendance'
import { addWork, deleteWork } from '@/lib/learn.functions'
import type { LearnState } from '@/lib/learn.functions'
import type { Run } from './AdminDesk'

export function WorkDesk({ state, run }: { state: LearnState; run: Run }) {
  const { work, classes, now } = state
  const today = istToday(now)
  const [kind, setKind] = useState<WorkKind>('notes')
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [date, setDate] = useState(today)
  const [classId, setClassId] = useState('')
  const [sure, setSure] = useState<string | null>(null)
  const past = classes.filter((c) => c.status !== 'off' && daysUntil(c.date, now) <= 0).reverse()

  return (
    <section aria-labelledby="work-desk-title" className="learn-block">
      <div className="learn-block-head">
        <h2 id="work-desk-title">Notes, blogs and assignments</h2>
      </div>
      <p className="learn-rule work-rule">Add these whenever you make one. Nothing is due, and posts you publish here are listed on their own.</p>
      <form
        className="desk-form"
        onSubmit={(e) => {
          e.preventDefault()
          void run(
            (s) => s,
            () => addWork({ data: { kind, title, url: url.trim(), date, classId: classId || null } }),
          ).then((ok) => {
            if (!ok) return
            setTitle('')
            setUrl('')
            setClassId('')
          })
        }}
      >
        <label>
          Type
          <select value={kind} onChange={(e) => setKind(e.target.value as WorkKind)}>
            {WORK_KINDS.map((k) => (
              <option key={k} value={k}>
                {WORK_NAME[k]}
              </option>
            ))}
          </select>
        </label>
        <label className="desk-link">
          Title
          <input value={title} maxLength={120} required onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="desk-link">
          Link (optional)
          <input value={url} list="own-posts" placeholder="https://" onChange={(e) => setUrl(e.target.value)} />
        </label>
        <label>
          Date
          <input type="date" value={date} max={today} required onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>
          From a class (optional)
          <select value={classId} onChange={(e) => setClassId(e.target.value)}>
            <option value="">No class</option>
            {past.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn btn-solid">
          Add
        </button>
      </form>
      {work.length > 0 && (
        <ul className="made">
          {work.map((w) => (
            <li key={w.id}>
              <span className="made-kind">{WORK_NAME[w.kind]}</span>
              <span className="made-title">{w.title}</span>
              <span className="made-date">{formatClassDate(w.date)}</span>
              {!w.auto && (
                <button
                  type="button"
                  className="tag"
                  onClick={() => {
                    if (sure !== w.id) return setSure(w.id)
                    void run(
                      (s) => ({ ...s, work: s.work.filter((x) => x.id !== w.id) }),
                      () => deleteWork({ data: { id: w.id } }),
                    )
                  }}
                >
                  {sure === w.id ? 'Yes, delete it' : 'Delete'}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
