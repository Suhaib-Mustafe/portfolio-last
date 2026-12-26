import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, GitBranch, X, Check, Play } from 'lucide-react'
import { personal } from '../../data/personal'
import { skillCategories } from '../../data/skills'
import { services } from '../../data/services'
import { projects } from '../../data/projects'
import { journey, certifications } from '../../data/journey'
import { useSectionAnimation } from '../../hooks/useSectionAnimation'
import ChapterIndicator from '../common/ChapterIndicator'
import SectionHeading from '../common/SectionHeading'
import Contact from './Contact/Contact'
import Footer from '../layout/Footer'

function AboutSection() {
  return (
    <section className="chapter about-chapter" id="about">
      <div className="about-grid">
        <div className="portrait-panel reveal">
          <div className="portrait-placeholder" aria-label="Suhaib Mustafe monogram portrait placeholder">
            <span>SM</span>
          </div>
        </div>
        <div className="about-copy">
          <SectionHeading number="02" label="THE DEVELOPER" title="The person" accent="behind the code." />
          <p className="about-lead reveal">Hi, I'm Suhaib Mustafe, a Software Developer based in Hargeisa, Somaliland.</p>
          <div className="about-body reveal">
            <p>My programming journey began in 2024 with a curiosity about how technology works.</p>
            <p>Today, I build full-stack web applications and explore how AI automation can help businesses save time, simplify workflows, and solve everyday challenges.</p>
            <p>I enjoy turning ideas into working products, learning new technologies, and understanding the problems behind the software I build.</p>
            <p>My goal is to create technology that makes a meaningful difference.</p>
          </div>
          <dl className="about-facts reveal">
            <div><dt>Location</dt><dd>{personal.location}</dd></div>
            <div><dt>Focus</dt><dd>{personal.title}</dd></div>
            <div><dt>Languages</dt><dd>Somali and English</dd></div>
            <div><dt>Building since</dt><dd>2024</dd></div>
          </dl>
        </div>
      </div>
    </section>
  )
}

function SkillsSection() {
  const [active, setActive] = useState(0)
  const category = skillCategories[active]
  return (
    <section className="chapter skills-chapter" id="skills">
      <SectionHeading number="03" label="THE TECHNOLOGY" title="My technical" accent="toolkit." supporting="The technologies I use to build applications, connect systems, and automate workflows." />
      <div className="skills-layout reveal">
        <div className="skill-tabs" role="tablist" aria-label="Technology categories">
          {skillCategories.map((item, index) => (
            <button type="button" role="tab" aria-selected={active === index} key={item.id} onClick={() => setActive(index)}>
              <span>{item.number}</span>{item.title}
            </button>
          ))}
        </div>
        <div className="technology-panel" role="tabpanel" aria-live="polite">
          <p>{category.number} / {category.title}</p>
          <div className="technology-list">
            {category.technologies.map((technology) => (
              <span key={technology} tabIndex="0">{technology}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function ServicesSection() {
  const [active, setActive] = useState(0)
  return (
    <section className="chapter services-chapter" id="services">
      <SectionHeading number="04" label="SERVICES" title="What I can" accent="build for you." />
      <div className="service-list reveal">
        {services.map((service, index) => (
          <article className={active === index ? 'service-row active' : 'service-row'} key={service.number}
            onMouseEnter={() => setActive(index)}>
            <button type="button" aria-expanded={active === index} onClick={() => setActive(active === index ? -1 : index)}>
              <span className="service-number">{service.number}</span>
              <h3>{service.title}</h3>
              <span className="service-symbol" aria-hidden="true">↗</span>
            </button>
            <p>{service.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

function PhoneVisual({ running, setRunning }) {
  return (
    <div className="phone-demo" aria-label="HabitFlow interface demonstration">
      <div className="phone-device">
        <div className="phone-screen">
          <div className="phone-status"><b>9:41</b><span>•••</span></div>
          <p className="phone-greeting">Good evening</p>
          <h4>Daily habits</h4>
          <div className="habit-progress"><span style={{ '--progress': running ? '82%' : '62%' }}>82%</span></div>
          {['Morning reading', 'Plan tomorrow', 'Drink water'].map((habit, index) => (
            <button type="button" className={running && index === 0 ? 'habit checked' : 'habit'} key={habit} onClick={() => setRunning(!running)}>
              <span>{running && index === 0 ? '✓' : ''}</span>{habit}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function PrinterVisual({ running, setRunning }) {
  return (
    <div className="printer-demo" aria-label="Daabaco printer demonstration">
      <button type="button" className="print-button" onClick={() => setRunning(!running)}><Play size={15} /> Print Demo</button>
      <div className={running ? 'printer active' : 'printer'}>
        <div className="printer-display">DAABACO</div>
        <div className="printer-paper digital">Document</div>
        <div className="printer-body"><div className="printer-slot" /><div className="printer-output"><div className="printed-sheet">Daabaco</div></div></div>
      </div>
    </div>
  )
}

function NetworkVisual({ running, setRunning }) {
  return (
    <div className="network-demo" aria-label="Illustrative automation workflow">
      <button type="button" className="print-button" onClick={() => setRunning(!running)}><Play size={15} /> Run Workflow Demo</button>
      <div className={running ? 'network active' : 'network'}>
        {['Incoming', 'Process', 'AI', 'Action', 'Result'].map((label, index) => (
          <div className="network-node" key={label}><span>{index + 1}</span><b>{label}</b></div>
        ))}
      </div>
    </div>
  )
}

function ProjectModal({ project, onClose, onNavigate }) {
  const closeRef = useRef(null)
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => { document.body.style.overflow = previousOverflow }
  }, [project.id])
  if (!project) return null
  const index = projects.findIndex((item) => item.id === project.id)
  const navigate = (direction) => onNavigate(projects[(index + direction + projects.length) % projects.length])
  return (
    <div className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title"
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose()
        if (event.key === 'ArrowLeft') navigate(-1)
        if (event.key === 'ArrowRight') navigate(1)
      }}>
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
            {project.contributions && <><h3>My Role</h3><p>{project.role}</p><ul>{project.contributions.map((item) => <li key={item}>{item}</li>)}</ul></>}
          </div>
          <aside>
            <h3>Key Features</h3><ul>{project.features.map((item) => <li key={item}><Check size={14} />{item}</li>)}</ul>
            {project.technologies.length > 0 && <><h3>Technologies</h3><div className="modal-tags">{project.technologies.map((item) => <span key={item}>{item}</span>)}</div></>}
            <div className="modal-links">
              {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer"><GitBranch size={16} />Source code</a>}
              {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer"><ExternalLink size={16} />Live demo</a>}
            </div>
          </aside>
        </div>
        <div className="modal-navigation">
          <button type="button" onClick={() => navigate(-1)}><ArrowLeft size={18} />Previous</button>
          <button type="button" onClick={() => navigate(1)}>Next<ArrowRight size={18} /></button>
        </div>
      </div>
    </div>
  )
}

function ProjectsSection() {
  const [active, setActive] = useState(0)
  const [modal, setModal] = useState(null)
  const [running, setRunning] = useState(false)
  const project = projects[active]
  const go = (direction) => { setActive((active + direction + projects.length) % projects.length); setRunning(false) }
  return (
    <section className="chapter projects-chapter" id="projects">
      <SectionHeading number="05" label="SELECTED PROJECTS" title="Ideas turned" accent="into reality." supporting="A selection of projects exploring productivity, digital services and business automation." />
      <div className="project-stage reveal">
        <div className="project-copy" key={project.id}>
          <p className="project-index">0{active + 1} / 03</p>
          <p className="project-category">{project.category}</p>
          <h3>{project.title}</h3>
          {project.status === 'In Development' && <span className="status-pill">In Development</span>}
          <p className="project-description">{project.description}</p>
          <dl><div><dt>Role</dt><dd>{project.role}</dd></div></dl>
          <div className="project-actions">
            <button type="button" className="details-button" onClick={() => setModal(project)}>View Project Details <ArrowRight size={17} /></button>
            {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">GitHub <ExternalLink size={15} /></a>}
          </div>
        </div>
        <div className="project-visual" key={`${project.id}-visual`}>
          {project.visualType === 'phone' && <PhoneVisual running={running} setRunning={setRunning} />}
          {project.visualType === 'printer' && <PrinterVisual running={running} setRunning={setRunning} />}
          {project.visualType === 'network' && <NetworkVisual running={running} setRunning={setRunning} />}
        </div>
      </div>
      <div className="project-navigation">
        <button type="button" onClick={() => go(-1)} aria-label="Previous project"><ArrowLeft /></button>
        <span>{String(active + 1).padStart(2, '0')} / 03</span>
        <button type="button" onClick={() => go(1)} aria-label="Next project"><ArrowRight /></button>
      </div>
      {modal && <ProjectModal project={modal} onClose={() => setModal(null)} onNavigate={setModal} />}
    </section>
  )
}

function JourneySection() {
  const [active, setActive] = useState(0)
  return (
    <section className="chapter journey-chapter" id="journey">
      <SectionHeading number="06" label="MY JOURNEY" title="Learning." accent="Building. Growing." />
      <div className="timeline reveal">
        {journey.map((item, index) => (
          <article className={active === index ? 'timeline-item active' : 'timeline-item'} key={item.title}>
            <button type="button" aria-expanded={active === index} onClick={() => setActive(active === index ? -1 : index)}>
              <span className="timeline-year">{item.period}</span>
              <span className="timeline-marker" />
              <span className="timeline-content"><b>{item.title}</b>{active === index && <em>{item.detail}</em>}<small>{item.status === 'planned' ? 'Planned' : 'Completed'}</small></span>
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}

export default function PortfolioSections() {
  const scope = useRef(null)
  useSectionAnimation(scope)
  return (
    <div className="portfolio-sections" ref={scope}>
      <ChapterIndicator />
      <AboutSection />
      <SkillsSection />
      <ServicesSection />
      <ProjectsSection />
      <JourneySection />
      {certifications.length > 0 && <section className="chapter credentials-chapter" id="credentials"><SectionHeading number="07" label="CREDENTIALS" title="Continuous" accent="learning." /></section>}
      <Contact />
      <Footer />
    </div>
  )
}
