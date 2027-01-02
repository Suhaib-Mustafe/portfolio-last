import { ArrowUp } from 'lucide-react'
import Logo from '../common/Logo'
import { usePublicContent } from '../../hooks/usePublicContent.js'

const copyrightYear = new Date().getFullYear()

export default function Footer() {
  const { personal } = usePublicContent()
  const backToTop = () => {
    window.location.hash = 'top'
    window.dispatchEvent(new CustomEvent('studio-camera', { detail: 'STUDIO_HOME' }))
  }
  return (
    <footer className="portfolio-footer">
      <div className="footer-brand"><Logo /><p>Software Developer &amp; AI Automation</p></div>
      <div className="footer-meta">
        <span>{personal.location}</span>
        <div className="footer-socials">
          <a href={personal.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={personal.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </div>
      <div className="footer-end">
        <p>Designed &amp; built by Suhaib Mustafe.</p>
        <p>© {copyrightYear} Suhaib.tech</p>
        <button type="button" onClick={backToTop} aria-label="Back to top"><ArrowUp size={18} /></button>
      </div>
    </footer>
  )
}
