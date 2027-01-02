import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Play, Check, RotateCcw, ExternalLink, Info } from 'lucide-react'
import { usePublicContent } from '../../../hooks/usePublicContent.js'
import { scrollToChapter } from '../../../utils/world'
import {
  ui, HABITS, PRINT_TIMING, WORKFLOW_TIMING, startPrintDemo, startWorkflowDemo, toggleHabit, resetHabits,
  cancelPrintDemo, cancelWorkflowDemo,
} from '../../../utils/uiState'
import ProjectModal from '../ProjectModal'

const RING = 2 * Math.PI * 32

// Compute the current week once when the demo mounts (kept out of render so
// the component stays pure across re-renders).
function buildWeek() {
  const now = new Date()
  const start = new Date(now)
  start.setDate(now.getDate() - now.getDay())
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(start)
    day.setDate(start.getDate() + i)
    return {
      key: i,
      day: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][i],
      date: day.getDate(),
      today: day.toDateString() === now.toDateString(),
    }
  })
}

function HabitDemo() {
  const [habit, setHabit] = useState(() => [...ui.habit])
  const [week] = useState(buildWeek)
  const done = habit.filter(Boolean).length
  const pct = Math.round((done / HABITS.length) * 100)

  return (
    <div className="demo-panel habit-demo" aria-label="HabitFlow interactive demonstration">
      <div className="demo-head">
        <span className="demo-tag">Interactive demonstration</span>
        <span className="demo-count" aria-live="polite">{done} / {HABITS.length} completed</span>
      </div>
      <div className="habit-demo-body">
        <div className="habit-ring" role="img" aria-label={`${pct}% of today's habits complete`}>
          <svg viewBox="0 0 80 80" aria-hidden="true">
            <circle cx="40" cy="40" r="32" className="ring-track" />
            <circle cx="40" cy="40" r="32" className="ring-value" style={{ strokeDasharray: RING, strokeDashoffset: RING * (1 - pct / 100) }} />
          </svg>
          <b>{pct}%</b>
        </div>
        <div className="habit-demo-controls">
          <div className="habit-list">
            {HABITS.map((label, index) => (
              <button
                key={label}
                type="button"
                className={habit[index] ? 'habit-btn done' : 'habit-btn'}
                aria-pressed={habit[index]}
                onClick={() => {
                  toggleHabit(index)
                  setHabit([...ui.habit])
                }}
              >
                <span className="habit-check" aria-hidden="true">{habit[index] && <Check size={12} />}</span>{label}
              </button>
            ))}
          </div>
          <div className="habit-calendar" aria-label="This week">
            {week.map((day) => (
              <div key={day.key} className={day.today ? 'cal-day today' : 'cal-day'}>
                <small>{day.day}</small><b>{day.date}</b>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="demo-foot">
        <button type="button" className="demo-reset" onClick={() => { resetHabits(); setHabit([...ui.habit]) }}>
          <RotateCcw size={13} /> Reset Demo
        </button>
        <span className="demo-note">Local demo data</span>
      </div>
    </div>
  )
}

const printSteps = [
  { at: 0, label: 'Sending document to printer' },
  { at: PRINT_TIMING.receive, label: 'Document received' },
  { at: PRINT_TIMING.activate, label: 'Status light active — feeding paper' },
  { at: PRINT_TIMING.feed, label: 'Printing through output slot' },
  { at: PRINT_TIMING.complete, label: 'Printed document ready — Daabaco' },
]

function PrintDemo() {
  const [state, setState] = useState(() => ({ active: ui.print.active, done: ui.print.done, step: -1 }))
  const timers = useRef([])
  useEffect(() => {
    const reset = () => {
      timers.current.forEach(clearTimeout)
      timers.current = []
      cancelPrintDemo()
      setState({ active: false, done: false, step: -1 })
    }
    window.addEventListener('experience-reset', reset)
    window.addEventListener('project-exit', reset)
    return () => {
      timers.current.forEach(clearTimeout)
      cancelPrintDemo()
      window.removeEventListener('experience-reset', reset)
      window.removeEventListener('project-exit', reset)
    }
  }, [])

  const resetTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  const run = () => {
    resetTimers()
    startPrintDemo()
    setState({ active: true, done: false, step: 0 })
    printSteps.forEach((item, index) => {
      if (index === 0) return
      timers.current.push(setTimeout(() => {
        setState((current) => ({ ...current, step: index }))
        if (item.at === PRINT_TIMING.complete) {
          ui.print.active = false
          ui.print.done = true
          setState({ active: false, done: true, step: index })
        }
      }, item.at))
    })
  }

  const current = printSteps[Math.min(state.step < 0 ? 0 : state.step, printSteps.length - 1)]

  return (
    <div className="demo-panel print-demo" aria-label="Daabaco printer demonstration">
      <div className="demo-head">
        <span className="demo-tag">Interactive demonstration</span>
        <span className={state.done ? 'demo-status done' : state.active ? 'demo-status live' : 'demo-status'} aria-live="polite">
          {state.active ? 'Printing…' : state.done ? 'Complete' : 'Ready'}
        </span>
      </div>
      <div className="print-demo-row">
        <button type="button" className="demo-run" onClick={run} disabled={state.active}>
          <Play size={15} /> {state.active ? 'Printing…' : state.done ? 'Print Demo Again' : 'Print Demo'}
        </button>
        <ol className="demo-steps">
          {printSteps.map((item, index) => (
            <li key={item.label} className={state.step > index || state.done ? 'done' : state.step === index ? 'active' : ''}>
              <i aria-hidden="true" />{item.label}
            </li>
          ))}
        </ol>
      </div>
      <p className="demo-status-line" aria-live="polite">{state.active || state.done ? current.label : 'Press Print Demo to replay the print sequence.'}</p>
    </div>
  )
}

function WorkflowDemo() {
  const [state, setState] = useState(() => ({ active: ui.workflow.active, done: ui.workflow.done, step: -1 }))
  const timers = useRef([])
  useEffect(() => {
    const reset = () => {
      timers.current.forEach(clearTimeout)
      timers.current = []
      cancelWorkflowDemo()
      setState({ active: false, done: false, step: -1 })
    }
    window.addEventListener('experience-reset', reset)
    window.addEventListener('project-exit', reset)
    return () => {
      timers.current.forEach(clearTimeout)
      cancelWorkflowDemo()
      window.removeEventListener('experience-reset', reset)
      window.removeEventListener('project-exit', reset)
    }
  }, [])

  const run = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    startWorkflowDemo()
    setState({ active: true, done: false, step: 0 })
    WORKFLOW_TIMING.steps.forEach((at, index) => {
      if (index === 0) return
      timers.current.push(setTimeout(() => setState((current) => ({ ...current, step: index })), at))
    })
    timers.current.push(setTimeout(() => {
      ui.workflow.active = false
      ui.workflow.done = true
      setState({ active: false, done: true, step: WORKFLOW_TIMING.steps.length })
    }, WORKFLOW_TIMING.complete))
  }

  return (
    <div className="demo-panel workflow-demo" aria-label="Illustrative automation workflow demonstration">
      <div className="demo-head">
        <span className="demo-tag">Illustrative demo — no external APIs</span>
        <span className={state.done ? 'demo-status done' : state.active ? 'demo-status live' : 'demo-status'} aria-live="polite">
          {state.active ? 'Running…' : state.done ? 'Demonstration complete' : 'Idle'}
        </span>
      </div>
      <div className="workflow-demo-row">
        <button type="button" className="demo-run" onClick={run} disabled={state.active}>
          <Play size={15} /> {state.active ? 'Running…' : state.done ? 'Run Workflow Demo Again' : 'Run Workflow Demo'}
        </button>
        <ol className="workflow-steps">
          {WORKFLOW_TIMING.labels.map((label, index) => {
            const done = state.done || state.step > index
            const active = state.active && state.step === index
            return (
              <li key={label} className={done ? 'done' : active ? 'active' : ''}>
                <span>{index + 1}</span>{label}
              </li>
            )
          })}
        </ol>
      </div>
      <p className="demo-status-line" aria-live="polite">
        {state.done
          ? 'Demonstration completed. This simulates a workflow and does not represent real business results.'
          : state.active
            ? `Step ${state.step + 1} of ${WORKFLOW_TIMING.labels.length}: ${WORKFLOW_TIMING.labels[Math.max(0, state.step)]}`
            : 'Incoming Request → Data Processing → AI Analysis → Automated Action → Result'}
      </p>
    </div>
  )
}

export default function ProjectsPanel({ visible, projectIndex, staticMode }) {
  const { projects } = usePublicContent()
  // In scroll-driven mode the visible project is derived from scroll position.
  // In static mode (fallback / reduced motion) scrolling doesn't drive chapters,
  // so Prev/Next keeps its own local index.
  const [localIndex, setLocalIndex] = useState(projectIndex)
  const [modal, setModal] = useState(null)
  const wasVisible = useRef(false)
  const index = staticMode ? localIndex : projectIndex

  useEffect(() => {
    const reset = () => setModal(null)
    window.addEventListener('experience-reset', reset)
    return () => window.removeEventListener('experience-reset', reset)
  }, [])

  useEffect(() => {
    if (wasVisible.current && !visible) window.dispatchEvent(new CustomEvent('project-exit'))
    wasVisible.current = visible
  }, [visible])

  useEffect(() => {
    ui.modalOpen = Boolean(modal)
    return () => { ui.modalOpen = false }
  }, [modal])

  const project = projects[index]

  const go = (direction) => {
    const next = (index + direction + projects.length) % projects.length
    if (staticMode) {
      setLocalIndex(next)
    } else {
      scrollToChapter('projects', { project: next })
    }
  }

  return (
    <section
      id="projects"
      className={`world-panel projects-panel${visible ? ' is-active' : ''}`}
      aria-labelledby="projects-title"
      inert={visible ? undefined : true}
      aria-hidden={visible ? undefined : true}
    >
      <div className="projects-layout">
        <div className="projects-copy">
          <p className="panel-eyebrow rv">05 / FEATURED PROJECTS</p>
          <h2 id="projects-title" className="panel-title rv">Ideas turned <em>into reality.</em></h2>
          <div className="project-copy-cine rv" key={project.id}>
            <div className="project-meta-row">
              <p className="project-index">{String(index + 1).padStart(2, '0')} / 03</p>
              <p className="project-category">{project.category}</p>
              {project.status === 'In Development' && <span className="status-pill">In Development</span>}
            </div>
            <h3>{project.title}</h3>
            <p className="project-description">{project.description}</p>
            <dl className="project-facts">
              <div><dt>Role</dt><dd>{project.role}</dd></div>
              {project.id === 'daabaco' && <div><dt>Context</dt><dd>Collaborative project — Shop &amp; Admin modules</dd></div>}
              {project.technologies.length > 0 && (
                <div><dt>Stack</dt><dd className="project-tech">{project.technologies.map((tech) => <span key={tech}>{tech}</span>)}</dd></div>
              )}
            </dl>
            <div className="project-actions">
              <button type="button" className="details-button" onClick={() => setModal(project)}>
                <Info size={16} /> View Project Details
              </button>
              {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">GitHub <ExternalLink size={15} /></a>}
              {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">Live demo <ExternalLink size={15} /></a>}
            </div>
          </div>
          <div className="project-demo-wrap rv" key={`${project.id}-demo`}>
            {project.visualType === 'phone' && <HabitDemo />}
            {project.visualType === 'printer' && <PrintDemo />}
            {project.visualType === 'network' && <WorkflowDemo />}
          </div>
          <div className="project-nav-cine rv">
            <button type="button" onClick={() => go(-1)} aria-label="Previous project"><ArrowLeft size={18} />Previous</button>
            <div className="project-dots" role="group" aria-label="Choose project">
              {projects.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className={i === index ? 'active' : ''}
                  aria-label={`Show project ${i + 1}: ${item.title}`}
                  aria-current={i === index ? 'true' : undefined}
                  onClick={() => {
                    if (staticMode) setLocalIndex(i)
                    else scrollToChapter('projects', { project: i })
                  }}
                />
              ))}
            </div>
            <button type="button" onClick={() => go(1)} aria-label="Next project">Next<ArrowRight size={18} /></button>
          </div>
        </div>
        <div className="projects-stage-space" aria-hidden="true">
          <span className="project-ghost-index">{String(index + 1).padStart(2, '0')}</span>
          <span className="project-scroll-hint">Scroll to move between projects</span>
        </div>
      </div>
      {modal && <ProjectModal project={modal} onClose={() => setModal(null)} onNavigate={setModal} />}
    </section>
  )
}
