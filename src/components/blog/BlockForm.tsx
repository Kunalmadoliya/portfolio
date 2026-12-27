import { useState } from 'react'
import { PhotoButton } from './PhotoButton'
import { blockSource, parseBody } from '@/lib/blocks'

export function BlockForm({ type, onInsert, onCancel }: { type: 'quiz' | 'poll'; onInsert: (source: string) => void; onCancel: () => void }) {
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(type === 'quiz' ? ['', '', '', ''] : ['', '', ''])
  const [answer, setAnswer] = useState(0)
  const [why, setWhy] = useState('')
  const [photo, setPhoto] = useState('')
  const [alt, setAlt] = useState('')
  const [error, setError] = useState<string | null>(null)

  return (
    <form
      className="block-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (type === 'quiz' && !options[answer].trim()) return setError('The correct option is empty.')
        const kept = options.map((text, i) => ({ text: text.trim(), i })).filter((o) => o.text)
        const source = blockSource({ type, question, options: kept.map((o) => o.text), answer: kept.findIndex((o) => o.i === answer), why, image: photo ? { src: photo, alt } : null })
        const { errors } = parseBody(source)
        if (errors.length) return setError(errors[0])
        onInsert(source)
      }}
    >
      <label>
        {type === 'quiz' ? 'Quiz question' : 'Poll question'}
        <input value={question} maxLength={300} required autoFocus onChange={(e) => setQuestion(e.target.value)} />
      </label>
      {photo ? (
        <div className="block-photo">
          <img src={photo} alt="" />
          <label>
            What the photo shows, for people who can’t see it
            <input value={alt} maxLength={160} onChange={(e) => setAlt(e.target.value)} />
          </label>
          <button type="button" className="work-btn" onClick={() => setPhoto('')}>
            Remove photo
          </button>
        </div>
      ) : (
        <div>
          <PhotoButton label="Add a photo" onDone={setPhoto} onError={setError} />
        </div>
      )}
      <fieldset>
        <legend>{type === 'quiz' ? 'Options. Pick the correct one.' : 'Options'}</legend>
        {options.map((o, i) => (
          <div key={i} className="block-option">
            {type === 'quiz' && (
              <input type="radio" name="correct" checked={answer === i} aria-label={`Option ${i + 1} is correct`} onChange={() => setAnswer(i)} />
            )}
            <input
              value={o}
              maxLength={200}
              placeholder={`Option ${i + 1}`}
              aria-label={`Option ${i + 1}`}
              onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))}
            />
          </div>
        ))}
        {options.length < 8 && (
          <button type="button" className="tag" onClick={() => setOptions([...options, ''])}>
            Add option
          </button>
        )}
      </fieldset>
      {type === 'quiz' && (
        <label>
          Why it’s correct, shown after answering
          <input value={why} maxLength={600} onChange={(e) => setWhy(e.target.value)} />
        </label>
      )}
      <p role="alert" className="admin-error">
        {error}
      </p>
      <div className="editor-actions">
        <button type="submit" className="btn btn-solid">
          {type === 'quiz' ? 'Add question' : 'Insert poll'}
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
