import { ArrowUpRight } from 'lucide-react'
import Navbar from '../layout/Navbar'
import HeroBackground from './HeroBackground'
import ScrollIndicator from './ScrollIndicator'

export default function Hero() {
  return (
    <main className="hero-section" data-ready="true" id="top">
      <Navbar />
      <div className="opening-stage">
        <HeroBackground />
        <a className="skip-experience" href="#about">Skip to About</a>
        <div className="hero-content">
          <p className="hero-eyebrow">Suhaib.tech · The Midnight Studio</p>
          <h1 className="hero-title">
            <span className="title-mask"><span className="title-line title-line-first">Suhaib</span></span>
            <span className="title-mask title-mask-second"><span className="title-line title-line-second">Mustafe<span className="title-period">.</span></span></span>
          </h1>
          <p className="hero-subtitle">Software Developer &amp; AI Automation</p>
          <div className="hero-actions">
            <a className="primary-cta" href="#projects">
              Explore Projects <ArrowUpRight size={20} strokeWidth={2.2} />
            </a>
            <a className="secondary-cta" href="mailto:suhaybmustafe548@gmail.com">Get in touch</a>
          </div>
        </div>
        <ScrollIndicator />
      </div>
    </main>
  )
}
