import { Link } from '@tanstack/react-router'
import { PROFILE } from '@/content'

export function Footer() {
  return (
    <footer className="wrap footer">
      <span>© {new Date().getFullYear()} Kunal Madoliya, AI engineer in New Delhi, India.</span>
      <nav aria-label="Footer" className="footer-links">
        <Link to="/blog" data-hover>
          Blog
        </Link>
        <Link to="/notes" data-hover>
          Notes
        </Link>
        <a href={PROFILE.cv} target="_blank" rel="noopener noreferrer" data-hover>
          Resume
        </a>
        <a href="/llms.txt" data-hover>
          llms.txt
        </a>
        <a href="/sitemap.xml" data-hover>
          Sitemap
        </a>
      </nav>
    </footer>
  )
}
