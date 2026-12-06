import { CERTIFICATES, EXPERIENCE } from '@/content'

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
              <p className="event-note">{e.note}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="certs">
        <h3 className="sub-title">Certificates</h3>
        <ul className="cert-list">
          {CERTIFICATES.map((c) => (
            <li key={c.verify} className="cert">
              <a className="cert-shot" href={c.verify} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
                <img src={c.image} alt="" loading="lazy" decoding="async" width={1000} height={708} />
              </a>
              <div className="cert-body">
                <p className="cert-meta">
                  {c.issuer}, {c.year}
                </p>
                <h4 className="cert-name">{c.name}</h4>
                <p className="cert-note">{c.note}</p>
                <a className="cert-verify" href={c.verify} target="_blank" rel="noopener noreferrer" data-hover>
                  Verify certificate
                  <span className="sr-only"> for {c.name} on ChaiCode</span>
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
