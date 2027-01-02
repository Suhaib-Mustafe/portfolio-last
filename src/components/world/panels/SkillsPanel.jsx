import { useRef, useState } from 'react'
import { usePublicContent } from '../../../hooks/usePublicContent.js'
import { technologyMeta } from '../../../data/technologyMeta'
import { ui } from '../../../utils/uiState'
import TechIcon from '../TechIcon'

export default function SkillsPanel({ visible }) {
  const { skillCategories } = usePublicContent()
  const [active, setActive] = useState(0)
  const tabRefs = useRef([])
  const category = skillCategories[active]

  const select = (index) => {
    const next = (index + skillCategories.length) % skillCategories.length
    setActive(next)
    ui.skillIndex = next
    ui.hoverTech = null
  }

  const onTabKey = (event) => {
    const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
    if (event.key in keys) {
      event.preventDefault()
      const next = (active + keys[event.key] + skillCategories.length) % skillCategories.length
      select(next)
      tabRefs.current[next]?.focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      select(0)
      tabRefs.current[0]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      const last = skillCategories.length - 1
      select(last)
      tabRefs.current[last]?.focus()
    }
  }

  return (
    <section
      id="skills"
      className={`world-panel skills-panel${visible ? ' is-active' : ''}`}
      aria-labelledby="skills-title"
      inert={visible ? undefined : true}
      aria-hidden={visible ? undefined : true}
    >
      <div className="skills-layout-cine">
        <div className="skills-copy">
          <p className="panel-eyebrow rv">03 / THE TECHNOLOGY</p>
          <h2 id="skills-title" className="panel-title">
            <span className="title-mask"><span className="title-row rv">My technical</span></span>
            <span className="title-mask"><span className="title-row rv accent">toolkit.</span></span>
          </h2>
          <p className="panel-support rv">The technologies I use to build applications, connect systems, and automate workflows.</p>
          <div className="skill-tabs-cine rv" role="tablist" aria-label="Technology categories" onKeyDown={onTabKey}>
            {skillCategories.map((item, index) => (
              <button
                key={item.id}
                ref={(node) => { tabRefs.current[index] = node }}
                id={`skill-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={active === index}
                aria-controls={`skill-panel-${item.id}`}
                tabIndex={active === index ? 0 : -1}
                className={active === index ? 'is-selected' : ''}
                onClick={() => select(index)}
              >
                <span>{item.number}</span>
                {item.title}
                <i aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
        <div
          className="tech-panel rv"
          role="tabpanel"
          id={`skill-panel-${category.id}`}
          aria-labelledby={`skill-tab-${category.id}`}
          tabIndex={0}
        >
          <div className="tech-panel-head">
            <span>{category.number}</span>
            <h3>{category.title}</h3>
          </div>
          <ul className="tech-list">
            {category.technologies.map((technology) => {
              const meta = technologyMeta[technology] || { icon: 'Code2', purpose: 'Technology used in my toolkit.' }
              return (
                <li key={technology}>
                  <div
                    className="tech-chip"
                    tabIndex={0}
                    role="group"
                    aria-label={`${technology}: ${meta.purpose}`}
                    onMouseEnter={() => { ui.hoverTech = technology }}
                    onMouseLeave={() => { if (ui.hoverTech === technology) ui.hoverTech = null }}
                    onFocus={() => { ui.hoverTech = technology }}
                    onBlur={() => { if (ui.hoverTech === technology) ui.hoverTech = null }}
                  >
                    <span className="tech-icon"><TechIcon name={meta.icon} size={17} /></span>
                    <span className="tech-text"><b>{technology}</b><small>{meta.purpose}</small></span>
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="tech-hint" aria-hidden="true">Select a category to reorganise the orbit view.</p>
        </div>
      </div>
    </section>
  )
}
