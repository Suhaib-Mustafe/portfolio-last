import { useState } from 'react'
import Logo from '../common/Logo'
import MobileMenu from './MobileMenu'
import { cvConfig } from '../../config/cvConfig'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <header className="navbar">
        <Logo />
        <nav className="desktop-nav" aria-label="Primary navigation">
          <a href="#about">About</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
          {cvConfig.available ? (
            <a className="cv-button" href={cvConfig.publicPath} download={cvConfig.filename}>Download CV</a>
          ) : (
            <span className="cv-button cv-disabled" aria-disabled="true" title="CV not provided yet">Download CV</span>
          )}
        </nav>
        <button className="menu-toggle" type="button" onClick={() => setOpen(true)} aria-label="Open navigation" aria-expanded={open}>
          <span /><span />
        </button>
      </header>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  )
}
