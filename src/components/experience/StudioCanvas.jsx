import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ui } from '../../utils/uiState'
import StudioScene from './StudioScene'
import SceneFallback from './SceneFallback'

function ActivityFrameLoop() {
  const invalidate = useThree((state) => state.invalidate)
  const frame = useRef(0)
  const lastActivity = useRef(0)

  useEffect(() => {
    const step = () => {
      frame.current = 0
      invalidate()
      const demoActive = ui.print.active || ui.workflow.active
      if (performance.now() - lastActivity.current < 650 || demoActive) {
        frame.current = requestAnimationFrame(step)
      }
    }
    const wake = () => {
      lastActivity.current = performance.now()
      if (!frame.current) frame.current = requestAnimationFrame(step)
    }
    const events = ['scroll', 'pointermove', 'pointerdown', 'keydown', 'touchstart', 'resize', 'studio-activity']
    events.forEach((event) => window.addEventListener(event, wake, { passive: true }))
    wake()
    return () => {
      events.forEach((event) => window.removeEventListener(event, wake))
      cancelAnimationFrame(frame.current)
      frame.current = 0
    }
  }, [invalidate])

  return null
}

// Keep priority zero. A positive priority disables Fiber’s automatic render.
function FirstRenderedFrame({ onReady }) {
  const complete = useRef(false)
  const frame = useRef(0)

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  useFrame(() => {
    if (complete.current) return
    if (!onReady) return
    complete.current = true
    frame.current = requestAnimationFrame(() => {
      onReady()
      window.dispatchEvent(new Event('studio-activity'))
    })
  })

  return null
}

// Fiber deliberately loses the old context after the Canvas unmounts.
// Detach first so a retired renderer cannot disable its replacement.
function ContextGuard({ setFailed }) {
  const canvas = useThree(state => state.gl.domElement)
  useEffect(() => {
    const lost = event => {
      event.preventDefault()
      setFailed(true)
    }
    canvas.addEventListener('webglcontextlost', lost)
    return () => canvas.removeEventListener('webglcontextlost', lost)
  }, [canvas, setFailed])
  return null
}

export default function StudioCanvas({ lampOn, setLampOn, disable3D, quality = 'MEDIUM', onCameraView, onFail, onReady }) {
  const [failed, setFailed] = useState(false)
  const [mobile, setMobile] = useState(() => {
    const root = document.documentElement
    return root.clientWidth <= 768 || root.clientHeight < 460
  })

  useEffect(() => {
    const resize = () => {
      const root = document.documentElement
      setMobile(root.clientWidth <= 768 || root.clientHeight < 460)
    }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  useEffect(() => {
    onFail?.(failed)
  }, [failed, onFail])

  if (disable3D || failed) return <SceneFallback />
  const low = quality === 'LOW'
  const high = quality === 'HIGH'
  const dpr = low ? [1, 1] : high ? [1, 1.5] : [1, 1.25]
  const shadows = low ? false : !mobile

  return (
    <div
      className="studio-canvas"
      onContextMenu={(event) => event.preventDefault()}
      aria-label="Interactive 3D model of Suhaib's midnight developer studio"
    >
      <Canvas
        frameloop="demand"
        shadows={shadows}
        dpr={dpr}
        gl={{ antialias: high && !mobile, alpha: false, powerPreference: high ? 'high-performance' : 'default' }}
        camera={{ position: mobile ? [1, 6.1, 13] : [3.6, 5.25, 12.6], fov: mobile ? 38 : 34 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.22
          gl.outputColorSpace = THREE.SRGBColorSpace
        }}
        fallback={<SceneFallback />}
      >
        <ActivityFrameLoop />
        <ContextGuard setFailed={setFailed} />
        <Suspense fallback={null}>
          <StudioScene
            mobile={mobile}
            lampOn={lampOn}
            setLampOn={setLampOn}
            quality={quality}
            onCameraView={onCameraView}
          />
          <FirstRenderedFrame onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  )
}
