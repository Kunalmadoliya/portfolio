import { CLIENT_WORK } from '@/content'

function domain(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

export function ClientWork() {
  return (
    <section id="clients" className="section wrap" aria-labelledby="clients-title">
      <div className="section-head">
        <h2 id="clients-title">Internship and freelance work</h2>
        <p className="section-note">Real work for real businesses.</p>
      </div>

      <ol className="cases">
        {CLIENT_WORK.map((c) => (
          <li key={c.name} className="case">
            <figure className="case-shot">
              {c.preview && c.href ? (
                <a
                  className="browser"
                  href={c.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={-1}
                  data-cue="none"
                >
                  <span className="browser-bar" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                    <span className="browser-url">{domain(c.href)}</span>
                  </span>
                  <img
                    src={c.preview}
                    alt={`Screenshot of ${domain(c.href)}`}
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={500}
                  />
                </a>
              ) : null}
              {c.shotNote && <figcaption>{c.shotNote}</figcaption>}
            </figure>

            <div className="case-body">
              <p className="case-meta">
                <span className="case-role">{c.role}</span>
                <span>{c.when}</span>
              </p>
              <h3 className="case-name">{c.name}</h3>
              <p className="case-what">{c.what}</p>
              <ul className="case-points">
                {c.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {c.href && (
                <a className="btn" href={c.href} target="_blank" rel="noopener noreferrer" data-hover>
                  {c.hrefLabel}
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
