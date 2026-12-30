import { useEffect, useRef } from 'react'
import Logo from '../common/Logo'
import { cvConfig } from '../../config/cvConfig'

export default function MobileMenu({ open, onClose }) {
  const menuRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    if (open) {
      closeRef.current?.focus()
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const effects = Array.from(menuRef.current.querySelectorAll('.mobile-menu-link'), (item, i) =>
        item.animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
          { duration: 550, delay: 120 + i * 80, easing: 'ease-out', fill: 'backwards' }))
      return () => effects.forEach(effect => effect.cancel())
    }
  }, [open])

  useEffect(() => {
    const keydown = (event) => { if (open && event.key === 'Escape') onClose() }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [open, onClose])

  return (
    <div className={`mobile-menu ${open ? 'is-open' : ''}`} ref={menuRef} aria-hidden={!open} inert={!open}>
      <div className="mobile-menu-head">
        <Logo />
        <button ref={closeRef} className="menu-close" type="button" onClick={onClose} aria-label="Close navigation">
          <span /><span />
        </button>
      </div>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        <a className="mobile-menu-link" href="#about" onClick={onClose}>About</a>
        <a className="mobile-menu-link" href="#projects" onClick={onClose}>Projects</a>
        <a className="mobile-menu-link" href="#contact" onClick={onClose}>Contact</a>
        {cvConfig.available && (
          <a className="mobile-menu-link" href={cvConfig.publicPath} download={cvConfig.filename} onClick={onClose}>Download CV</a>
        )}
      </nav>
    </div>
  )
}
