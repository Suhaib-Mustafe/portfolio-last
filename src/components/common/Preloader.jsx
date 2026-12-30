import { useEffect, useRef, useState } from 'react'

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
    const node = ref.current
    const mark = node.querySelector('.preloader-mark').animate(
      [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 280, easing: 'ease-out' }
    )
    const sweep = node.querySelector('.preloader-sweep').animate(
      [{ transform: 'translateX(-90px)' }, { transform: 'translateX(90px)' }],
      { delay: 160, duration: 300, easing: 'ease-in-out', fill: 'both' }
    )
    const fade = node.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay: 510, duration: 180, fill: 'forwards'
    })
    const finish = () => setActive(false)
    fade.onfinish = finish
    const events = ['wheel', 'pointerdown', 'keydown', 'touchstart']
    events.forEach(type => window.addEventListener(type, finish, { passive: true }))
    return () => {
      events.forEach(type => window.removeEventListener(type, finish))
      for (const effect of [mark, sweep, fade]) effect.cancel()
    }
  }, [active, onComplete])

  if (!active) return null
  return (
    <div className="preloader" style={{pointerEvents: "none"}} ref={ref} aria-hidden="true">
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
