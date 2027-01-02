import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, GitBranch, X, Check } from 'lucide-react'
import { usePublicContent } from '../../hooks/usePublicContent.js'
import { trackPublicEvent } from '../../services/analyticsService'

export default function ProjectModal({ project, onClose, onNavigate }) {
  const { projects } = usePublicContent()
  useEffect(() => {
    if (project?.id) trackPublicEvent('project_view', { resourceId: project.id, path: '/projects' })
  }, [project?.id])
  const closeRef = useRef(null)
  const previousFocus = useRef(null)

  useEffect(() => {
    previousFocus.current = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      previousFocus.current?.focus?.()
    }
  }, [project.id])

  if (!project) return null
  const index = projects.findIndex((item) => item.id === project.id)
  const navigate = (direction) => onNavigate(projects[(index + direction + projects.length) % projects.length])

  return (
    <div
      className="project-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') { event.stopPropagation(); onClose() }
        if (event.key === 'ArrowLeft') navigate(-1)
        if (event.key === 'ArrowRight') navigate(1)
        if (event.key === 'Tab') {
          const controls = Array.from(event.currentTarget.querySelectorAll('button:not([disabled]), a[href]'))
          if (!controls.length) return
          const first = controls[0]
          const last = controls[controls.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }
      }}
    >
      <button ref={closeRef} className="modal-close" type="button" onClick={onClose} aria-label="Close project details" autoFocus><X /></button>
      <div className="modal-scroll">
        <div className="modal-heading">
          <p>{project.category}</p>
          <h2 id="project-modal-title">{project.title}</h2>
        </div>
        <div className="modal-grid">
          <div>
            <h3>Overview</h3><p>{project.description}</p>
            <h3>The Problem</h3><p>{project.problem}</p>
            <h3>The Solution</h3><p>{project.solution}</p>
            {project.contributions && (
              <>
                <h3>My Role</h3><p>{project.role}</p>
                <p className="modal-collab">Collaborative project — contributions listed below.</p>
                <ul>{project.contributions.map((item) => <li key={item}>{item}</li>)}</ul>
              </>
            )}
            {!project.contributions && <><h3>My Role</h3><p>{project.role}</p></>}
          </div>
          <aside>
            <h3>Key Features</h3>
            <ul>{project.features.map((item) => <li key={item}><Check size={14} />{item}</li>)}</ul>
            {project.technologies.length > 0 && (
              <>
                <h3>Technologies</h3>
                <div className="modal-tags">{project.technologies.map((item) => <span key={item}>{item}</span>)}</div>
              </>
            )}
            {(project.githubUrl || project.liveUrl) && (
              <div className="modal-links">
                {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer"><GitBranch size={16} />Source code</a>}
                {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer"><ExternalLink size={16} />Live demo</a>}
              </div>
            )}
          </aside>
        </div>
        <div className="modal-navigation">
          <button type="button" onClick={() => navigate(-1)}><ArrowLeft size={18} />Previous</button>
          <span>{String(index + 1).padStart(2, '0')} / 03</span>
          <button type="button" onClick={() => navigate(1)}>Next<ArrowRight size={18} /></button>
        </div>
      </div>
    </div>
  )
}
