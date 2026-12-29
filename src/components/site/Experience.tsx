import { EXPERIENCE } from '@/content'

export function Experience() {
  return (
    <section id="experience" className="section wrap" aria-labelledby="exp-title">
      <div className="section-head">
        <h2 id="exp-title">Experience</h2>
      </div>

      <ol className="timeline">
        {EXPERIENCE.map((e) => (
          <li key={`${e.when}-${e.title}`} className="event">
            <span className="event-when">{e.when}</span>
            <div>
              <h3 className="event-title">
                {e.title}
                <span className="sr-only">, {e.org}</span>
              </h3>
              <p className="event-org">
                {e.href ? (
                  <a
                    href={e.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-hover
                    data-preview={e.preview}
                    data-preview-label="Live site"
                  >
                    {e.org}
                  </a>
                ) : (
                  e.org
                )}
              </p>
              <p className={e.note.includes('See it above') ? 'event-note wide-only' : 'event-note'}>{e.note}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
