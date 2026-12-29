import { Link } from '@tanstack/react-router'
import { PROFILE } from '@/content'
import { PixelFigure } from '@/components/learn/PixelMe'
import { ShareLinks } from './ShareLinks'

export function Footer() {
  return (
    <footer className="wrap footer">
      <div className="footer-main">
        <span>© {new Date().getFullYear()} Kunal Madoliya, AI engineer in New Delhi, India.</span>
        <ShareLinks label="Share" />
      </div>
      <nav aria-label="Footer" className="footer-links">
        <Link to="/work" data-hover>
          Projects
        </Link>
        <Link to="/blog" data-hover>
          Blog
        </Link>
        <Link to="/notes" data-hover>
          Notes
        </Link>
        <Link to="/journey" data-hover>
          Journey
        </Link>
        <a href={PROFILE.cv} target="_blank" rel="noopener noreferrer" data-hover>
          Resume
        </a>
      </nav>
      <PixelFigure />
    </footer>
  )
}
