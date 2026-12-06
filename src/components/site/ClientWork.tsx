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
            <p className="case-meta">
              <span className="case-role">{c.role}</span>
              <span>{c.when}</span>
            </p>

            <div className="case-body">
              <h3 className="case-name">{c.name}</h3>
              <p className="case-what">{c.what}</p>
              <ul className="case-points">
                {c.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
              {c.href && (
                <a className="case-link" href={c.href} target="_blank" rel="noopener noreferrer" data-hover>
                  {domain(c.href)}
                </a>
              )}
            </div>

            {c.preview && c.href && (
              <a
                className="browser case-shot"
                href={c.href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
                aria-hidden="true"
                data-cue="none"
              >
                <span className="browser-bar">
                  <i />
                  <i />
                  <i />
                  <span className="browser-url">{domain(c.href)}</span>
                </span>
                <img src={c.preview} alt="" loading="lazy" decoding="async" width={800} height={500} />
              </a>
            )}
          </li>
        ))}
      </ol>
    </section>
  )
}
