import { useState } from 'react'
import { usePublicContent } from '../../../hooks/usePublicContent.js'

export default function JourneyPanel({ visible }) {
  const { journey } = usePublicContent()
  const [active, setActive] = useState(0)
  return (
    <section
      id="journey"
      className={`world-panel journey-panel${visible ? ' is-active' : ''}`}
      aria-labelledby="journey-title"
      inert={visible ? undefined : true}
      aria-hidden={visible ? undefined : true}
    >
      <div className="journey-layout">
        <div className="journey-copy">
          <p className="panel-eyebrow rv">06 / MY JOURNEY</p>
          <h2 id="journey-title" className="panel-title">
            <span className="title-mask"><span className="title-row rv">Learning.</span></span>
            <span className="title-mask"><span className="title-row rv accent">Building.</span></span>
            <span className="title-mask"><span className="title-row rv gold">Growing.</span></span>
          </h2>
          <p className="panel-support rv">Education, training and milestones — in chronological order.</p>
        </div>
        <div className="timeline-cine rv">
          <span className="timeline-rail" aria-hidden="true" />
          <span className="timeline-rail-fill" aria-hidden="true" />
          {journey.map((item, index) => {
            const open = active === index
            const planned = item.status === 'planned' || item.status === 'future'
            return (
              <article className={open ? 'timeline-row active' : 'timeline-row'} key={item.title}>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`journey-detail-${index}`}
                  onClick={() => setActive(open ? -1 : index)}
                >
                  <span className="timeline-year">{item.period}</span>
                  <span className="timeline-marker" aria-hidden="true" />
                  <span className="timeline-content">
                    <b>{item.title}</b>
                    <small className={planned ? 'planned' : 'completed'}>{planned ? 'Planned' : 'Completed'}</small>
                  </span>
                </button>
                <div className="timeline-detail" id={`journey-detail-${index}`} hidden={!open}>
                  <p>{item.detail}</p>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
