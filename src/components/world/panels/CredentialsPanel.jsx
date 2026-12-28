import { useEffect, useRef, useState } from 'react'
import { X, ZoomIn, ZoomOut, ExternalLink } from 'lucide-react'

// Only real entries in data/journey.js are rendered. The chapter is skipped
// entirely by the controller while the array is empty.
export default function CredentialsPanel({ visible, items }) {
  const [open, setOpen] = useState(null)
  const [zoom, setZoom] = useState(1)
  const closeRef = useRef(null)
  const previousFocus = useRef(null)

  useEffect(() => {
    if (!open) return
    previousFocus.current = document.activeElement
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(null)
      if (event.key === '+' || event.key === '=') setZoom((z) => Math.min(2.5, z + 0.25))
      if (event.key === '-') setZoom((z) => Math.max(1, z - 0.25))
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
      previousFocus.current?.focus?.()
    }
  }, [open])

  if (!items?.length) return null

  return (
    <section
      id="credentials"
      className={`world-panel credentials-panel${visible ? ' is-active' : ''}`}
      aria-labelledby="credentials-title"
      inert={visible ? undefined : true}
      aria-hidden={visible ? undefined : true}
    >
      <div className="credentials-head">
        <p className="panel-eyebrow rv">07 / CREDENTIALS</p>
        <h2 id="credentials-title" className="panel-title">
          <span className="title-mask"><span className="title-row rv">Continuous</span></span>
          <span className="title-mask"><span className="title-row rv accent">learning.</span></span>
        </h2>
      </div>
      <ul className="credential-grid rv">
        {items.map((item, index) => (
          <li key={item.id || item.title || index} className="credential-card">
            <div className="credential-frame">
              {item.image ? <img src={item.image} alt={`${item.title || 'Certificate'} preview`} loading="lazy" /> : <span className="credential-mark">SM</span>}
            </div>
            <div className="credential-info">
              <p className="credential-issuer">{item.issuer}</p>
              <h3>{item.title}</h3>
              {item.date && <p className="credential-date">{item.date}</p>}
              <div className="credential-actions">
                <button type="button" onClick={() => { setZoom(1); setOpen(item) }}>View Certificate</button>
                {(item.verifyUrl || item.url) && (
                  <a href={item.verifyUrl || item.url} target="_blank" rel="noreferrer">Verify <ExternalLink size={14} /></a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {open && (
        <div className="credential-viewer" role="dialog" aria-modal="true" aria-labelledby="credential-viewer-title"
          onKeyDown={(event) => {
            if (event.key === 'Escape') setOpen(null)
            if (event.key === 'ArrowRight') setOpen(items[(items.indexOf(open) + 1) % items.length])
            if (event.key === 'ArrowLeft') setOpen(items[(items.indexOf(open) - 1 + items.length) % items.length])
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
          }}>
          <div className="credential-viewer-bar">
            <div>
              <p>{open.issuer}</p>
              <h3 id="credential-viewer-title">{open.title}</h3>
            </div>
            <div className="credential-viewer-tools">
              <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.25))} aria-label="Zoom out"><ZoomOut size={18} /></button>
              <button type="button" onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))} aria-label="Zoom in"><ZoomIn size={18} /></button>
              {(open.verifyUrl || open.url) && (
                <a href={open.verifyUrl || open.url} target="_blank" rel="noreferrer">Verification link <ExternalLink size={14} /></a>
              )}
              <button ref={closeRef} type="button" className="credential-close" onClick={() => setOpen(null)} aria-label="Close certificate viewer"><X size={20} /></button>
            </div>
          </div>
          <div className="credential-viewer-stage" onClick={() => setOpen(null)}>
            <div className="credential-zoom" style={{ transform: `scale(${zoom})` }} onClick={(event) => event.stopPropagation()}>
              {open.image
                ? <img src={open.image} alt={`${open.title} certificate`} />
                : <div className="credential-fallback"><span>SM</span><b>{open.title}</b><small>{open.issuer}</small></div>}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
