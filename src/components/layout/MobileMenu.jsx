import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import Logo from '../common/Logo'
import { cvConfig } from '../../config/cvConfig'

export default function MobileMenu({ open, onClose }) {
  const menuRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    document.body.classList.toggle('menu-open', open)
    if (open) {
      closeRef.current?.focus()
      const ctx = gsap.context(() => {
        gsap.fromTo('.mobile-menu-link', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: .08, duration: .55, ease: 'power3.out', delay: .12 })
      }, menuRef)
      return () => ctx.revert()
    }
  }, [open])

  useEffect(() => {
    const keydown = (event) => { if (open && event.key === 'Escape') onClose() }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [open, onClose])

  return (
    <div className={`mobile-menu ${open ? 'is-open' : ''}`} ref={menuRef} aria-hidden={!open}>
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
        {cvConfig.available ? (
          <a className="mobile-menu-link" href={cvConfig.publicPath} download={cvConfig.filename} onClick={onClose}>Download CV</a>
        ) : (
          <span className="mobile-menu-link mobile-cv-disabled" aria-disabled="true">Download CV <small>Unavailable</small></span>
        )}
      </nav>
    </div>
  )
}
