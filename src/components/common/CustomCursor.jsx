import { useEffect, useRef } from 'react'

export default function CustomCursor() {
  const dot = useRef(null)
  const ring = useRef(null)

  useEffect(() => {
    if (!window.matchMedia('(pointer:fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let x = -100, y = -100, rx = -100, ry = -100, frame
    const move = (event) => {
      x = event.clientX
      y = event.clientY
      if (!frame) frame = requestAnimationFrame(animate)
    }
    const animate = () => {
      rx += (x - rx) * .14
      ry += (y - ry) * .14
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`
      frame = Math.abs(rx-x) + Math.abs(ry-y) > .2 ? requestAnimationFrame(animate) : 0
    }
    const enter = () => ring.current?.classList.add('cursor-active')
    const leave = () => ring.current?.classList.remove('cursor-active')
    const interactives = document.querySelectorAll('a, button')
    window.addEventListener('mousemove', move)
    interactives.forEach(el => { el.addEventListener('mouseenter', enter); el.addEventListener('mouseleave', leave) })
    frame = requestAnimationFrame(animate)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('mousemove', move)
      interactives.forEach(el => { el.removeEventListener('mouseenter', enter); el.removeEventListener('mouseleave', leave) })
    }
  }, [])

  return <><div ref={dot} className="cursor-dot" /><div ref={ring} className="cursor-ring" /></>
}
