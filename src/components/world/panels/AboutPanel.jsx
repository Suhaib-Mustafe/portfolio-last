import { usePublicContent } from '../../../hooks/usePublicContent.js'

export default function AboutPanel({ visible }) {
  const { personal } = usePublicContent()
  return (
    <section
      id="about"
      className={`world-panel about-panel${visible ? ' is-active' : ''}`}
      aria-labelledby="about-title"
      inert={visible ? undefined : true}
      aria-hidden={visible ? undefined : true}
    >
      <div className="about-layout">
        <div className="about-main">
          <p className="panel-eyebrow rv">02 / THE DEVELOPER</p>
          <h2 id="about-title" className="panel-title">
            <span className="title-mask"><span className="title-row rv">The person</span></span>
            <span className="title-mask"><span className="title-row rv accent">behind the code.</span></span>
          </h2>
          <p className="about-lead rv">
            Hi, I&apos;m {personal.displayName}, a Software Developer based in {personal.location}.
          </p>
          <div className="about-body rv">
            <p>My programming journey began in 2024 with a curiosity about how technology works.</p>
            <p>Today, I build full-stack web applications and explore how AI automation can help businesses save time, simplify workflows, and solve everyday challenges.</p>
            <p>I enjoy turning ideas into working products, learning new technologies, and understanding the problems behind the software I build.</p>
            <p>My goal is to create technology that makes a meaningful difference.</p>
          </div>
          <dl className="about-facts rv">
            <div><dt>Location</dt><dd>{personal.location}</dd></div>
            <div><dt>Focus</dt><dd>{personal.title}</dd></div>
            <div><dt>Languages</dt><dd>{personal.languages.join(' and ')}</dd></div>
            <div><dt>Building since</dt><dd>{personal.journeyStart}</dd></div>
          </dl>
        </div>
        <aside className="portrait-panel rv" aria-label="Suhaib Mustafe">
          <div className="portrait-frame">
            <span className="portrait-rim" aria-hidden="true" />
            <div className="portrait-placeholder" role="img" aria-label="Suhaib Mustafe monogram">
              <span>SM</span>
            </div>
            <div className="portrait-caption">
              <span>{personal.location}</span>
              <small>Suhaib Mustafe</small>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}
