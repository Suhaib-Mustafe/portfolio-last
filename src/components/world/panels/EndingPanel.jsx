import { ArrowUp } from 'lucide-react'
import Logo from '../../common/Logo'
import { usePublicContent } from '../../../hooks/usePublicContent.js'
import { resetExperience } from '../../../utils/world'

const copyrightYear = new Date().getFullYear()

export default function EndingPanel({ visible }) {
  const { personal } = usePublicContent()
  return (
    <section
      id="ending"
      className={`world-panel ending-panel${visible ? ' is-active' : ''}`}
      aria-labelledby="ending-title"
      inert={visible ? undefined : true}
      aria-hidden={visible ? undefined : true}
    >
      <div className="ending-content">
        <p className="ending-eyebrow rv">THE MIDNIGHT STUDIO</p>
        <h2 id="ending-title" className="ending-wordmark rv">Suhaib<span>.tech</span></h2>
        <p className="ending-credit rv">Designed &amp; built by {personal.displayName}.</p>
        <div className="ending-links rv">
          <a href={personal.github} target="_blank" rel="noreferrer">GitHub</a>
          <a href={personal.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
          <a href={`mailto:${personal.email}`}>{personal.email}</a>
        </div>
        <div className="ending-meta rv">
          <span>{personal.location}</span>
          <span>© {copyrightYear} {personal.brand}</span>
          <button type="button" className="ending-top" onClick={() => resetExperience()} aria-label="Back to top">
            Back to Top <ArrowUp size={17} />
          </button>
        </div>
      </div>
      <div className="ending-brand" aria-hidden="true"><Logo compact /></div>
    </section>
  )
}
