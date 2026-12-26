import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'

export default function Preloader({ onComplete }) {
  const [active, setActive] = useState(() => (
    !sessionStorage.getItem('suhaib-preloader') &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ))
  const ref = useRef(null)

  useEffect(() => {
    if (!active) {
      onComplete()
      return
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sessionStorage.setItem('suhaib-preloader', '1')
      onComplete()
      return
    }
    sessionStorage.setItem('suhaib-preloader', '1')
    const ctx = gsap.context(() => {
      gsap.timeline({ onComplete: () => { setActive(false); onComplete() } })
        .from('.preloader-mark', { scale: .82, opacity: 0, duration: .55, ease: 'power3.out' })
        .fromTo('.preloader-sweep', { x: -90 }, { x: 90, duration: .55, ease: 'power2.inOut' }, '-=.15')
        .to(ref.current, { opacity: 0, duration: .35, ease: 'power2.inOut' }, '+=.18')
    }, ref)
    return () => ctx.revert()
  }, [active, onComplete])

  if (!active) return null
  return (
    <div className="preloader" ref={ref} aria-hidden="true">
      <svg className="preloader-mark" viewBox="0 0 76 58">
        <g fill="none" stroke="#ffcd75" strokeWidth="7" strokeLinecap="square" strokeLinejoin="miter">
          <path d="M34 7 8 22v10l26 16 18-11V16" />
          <path d="M8 22l26 15 18-11 16 10" />
          <path d="M52 26V8l16 10v32" />
        </g>
        <path className="preloader-sweep" d="M4 44L64 5" stroke="white" strokeWidth="3" />
      </svg>
    </div>
  )
}
