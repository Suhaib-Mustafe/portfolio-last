import { useState } from 'react'
import { usePublicContent } from '../../../hooks/usePublicContent.js'

const labels = [
  'Browser interface assembling from frontend, backend and database layers',
  'Automation workflow nodes activating in sequence',
  'Data travelling between two connected systems',
  'Structured database layers forming an organised store',
  'Separate software components assembling into one product',
]

function ServiceVisual({ index }) {
  if (index === 0) {
    return (
      <svg className="svc-svg" viewBox="0 0 420 300" role="img" aria-label={labels[0]}>
        <rect className="svc-line" x="70" y="38" width="280" height="188" rx="12" />
        <line className="svc-line" x1="70" y1="68" x2="350" y2="68" />
        <circle className="svc-dot teal" cx="90" cy="53" r="4" />
        <circle className="svc-dot gold" cx="104" cy="53" r="4" />
        <circle className="svc-dot" cx="118" cy="53" r="4" />
        <g className="svc-layer layer-front">
          <rect x="96" y="88" width="126" height="30" rx="6" />
          <rect x="96" y="128" width="126" height="76" rx="8" />
          <rect x="108" y="142" width="62" height="8" rx="4" />
          <rect x="108" y="158" width="96" height="6" rx="3" />
          <rect x="108" y="172" width="78" height="6" rx="3" />
        </g>
        <g className="svc-layer layer-back">
          <rect x="236" y="92" width="92" height="42" rx="8" />
          <rect x="248" y="104" width="44" height="7" rx="3.5" />
          <rect x="248" y="117" width="64" height="5" rx="2.5" />
          <text x="282" y="84" textAnchor="middle">API</text>
        </g>
        <g className="svc-layer layer-data">
          <ellipse cx="282" cy="158" rx="40" ry="12" />
          <path d="M242 158v30c0 7 18 12 40 12s40-5 40-12v-30" />
          <path d="M242 173c0 7 18 12 40 12s40-5 40-12" />
        </g>
        <path className="svc-flow" d="M222 134h14M222 170c10 0 10-36 20-36" />
      </svg>
    )
  }
  if (index === 1) {
    return (
      <svg className="svc-svg" viewBox="0 0 420 300" role="img" aria-label={labels[1]}>
        <path className="svc-line" d="M86 150h62M188 150h44M300 150h34" />
        <path className="svc-flow-path" d="M86 150h248" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} className={`svc-node node-${i}`}>
            <circle cx={[86, 166, 266, 352][i]} cy="150" r="26" />
            {i === 0 && <path d="M76 150l14-9v18z" />}
            {i === 1 && <path d="M157 141h18v18h-18zM162 136h18v18h-18z" />}
            {i === 2 && <path d="M256 150l8-10 8 10-8 10zM270 140l6 10-6 10" />}
            {i === 3 && <path d="M343 150l7 8 13-15" />}
          </g>
        ))}
        <circle className="svc-pulse p1" cx="86" cy="150" r="5" />
        <circle className="svc-pulse p2" cx="166" cy="150" r="5" />
        <circle className="svc-pulse p3" cx="266" cy="150" r="5" />
        <circle className="svc-pulse p4" cx="352" cy="150" r="5" />
      </svg>
    )
  }
  if (index === 2) {
    return (
      <svg className="svc-svg" viewBox="0 0 420 300" role="img" aria-label={labels[2]}>
        <g className="svc-system sys-a">
          <rect x="38" y="102" width="120" height="96" rx="12" />
          <rect x="54" y="120" width="58" height="8" rx="4" />
          <rect x="54" y="138" width="86" height="6" rx="3" />
          <rect x="54" y="152" width="70" height="6" rx="3" />
          <circle cx="62" cy="178" r="4" />
          <circle cx="76" cy="178" r="4" />
        </g>
        <g className="svc-system sys-b">
          <rect x="262" y="102" width="120" height="96" rx="12" />
          <rect x="278" y="120" width="58" height="8" rx="4" />
          <rect x="278" y="138" width="86" height="6" rx="3" />
          <rect x="278" y="152" width="70" height="6" rx="3" />
          <circle cx="286" cy="178" r="4" />
          <circle cx="300" cy="178" r="4" />
        </g>
        <rect className="svc-hub" x="176" y="132" width="68" height="36" rx="18" />
        <text x="210" y="154" textAnchor="middle">API</text>
        <path className="svc-line dashed" d="M158 150h18M244 150h18" />
        <path className="svc-wire" d="M158 150h86M244 150h18" />
        <circle className="svc-packet pk1" cx="170" cy="150" r="5" />
        <circle className="svc-packet pk2 gold" cx="230" cy="150" r="4" />
        <circle className="svc-packet pk3" cx="170" cy="150" r="4" />
      </svg>
    )
  }
  if (index === 3) {
    return (
      <svg className="svc-svg" viewBox="0 0 420 300" role="img" aria-label={labels[3]}>
        <g className="svc-db">
          {[0, 1, 2].map((i) => (
            <g key={i} className={`db-layer db-${i}`} style={{ '--i': i }}>
              <path d={`M140 ${96 + i * 48}v34c0 12 31 20 70 20s70-8 70-20v-34`} />
              <ellipse cx="210" cy={96 + i * 48} rx="70" ry="20" />
              <path d={`M140 ${113 + i * 48}c0 12 31 20 70 20s70-8 70-20`} />
            </g>
          ))}
        </g>
        <g className="svc-db-tags">
          <line x1="300" y1="106" x2="338" y2="106" /><text x="346" y="110">01</text>
          <line x1="300" y1="154" x2="338" y2="154" /><text x="346" y="158">02</text>
          <line x1="300" y1="202" x2="338" y2="202" /><text x="346" y="206">03</text>
        </g>
      </svg>
    )
  }
  return (
    <svg className="svc-svg" viewBox="0 0 420 300" role="img" aria-label={labels[4]}>
      <rect className="svc-product" x="122" y="84" width="176" height="132" rx="18" />
      <rect className="svc-comp comp-a" x="66" y="56" width="86" height="58" rx="12" />
      <rect className="svc-comp comp-b" x="268" y="52" width="86" height="58" rx="12" />
      <rect className="svc-comp comp-c" x="62" y="194" width="86" height="58" rx="12" />
      <rect className="svc-comp comp-d" x="272" y="196" width="86" height="58" rx="12" />
      <text className="svc-label" x="109" y="90" textAnchor="middle">UI</text>
      <text className="svc-label" x="311" y="86" textAnchor="middle">API</text>
      <text className="svc-label" x="105" y="228" textAnchor="middle">DATA</text>
      <text className="svc-label" x="315" y="230" textAnchor="middle">AUTH</text>
      <rect className="svc-comp-core" x="158" y="116" width="104" height="68" rx="12" />
      <path className="svc-plug" d="M152 86v30M268 82v34M152 196v28M272 198v26" />
    </svg>
  )
}

export default function ServicesPanel({ visible }) {
  const { services } = usePublicContent()
  const [active, setActive] = useState(0)
  return (
    <section
      id="services"
      className={`world-panel services-panel${visible ? ' is-active' : ''}`}
      aria-labelledby="services-title"
      inert={visible ? undefined : true}
      aria-hidden={visible ? undefined : true}
    >
      <div className="services-head">
        <div>
          <p className="panel-eyebrow rv">04 / SERVICES</p>
          <h2 id="services-title" className="panel-title">
            <span className="title-mask"><span className="title-row rv">What I can</span></span>
            <span className="title-mask"><span className="title-row rv accent">build for you.</span></span>
          </h2>
        </div>
        <div className="service-visual rv" aria-live="off" key={active}>
          <ServiceVisual index={active} />
        </div>
      </div>
      <div className="service-list-cine rv">
        {services.map((service, index) => {
          const open = active === index
          return (
            <article className={open ? 'service-row-cine active' : 'service-row-cine'} key={service.number}>
              <button
                type="button"
                id={`service-button-${index}`}
                aria-expanded={open}
                aria-controls={`service-desc-${index}`}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onClick={() => setActive(index)}
              >
                <span className="service-number">{service.number}</span>
                <h3>{service.title}</h3>
                <span className="service-symbol" aria-hidden="true">↗</span>
              </button>
              <div className="service-desc" id={`service-desc-${index}`} role="region" aria-labelledby={`service-button-${index}`}>
                <p>{service.description}</p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
