import { Suspense, useEffect, useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import StudioScene from './StudioScene'
import SceneFallback from './SceneFallback'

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

export default function StudioCanvas({ lampOn, setLampOn, disable3D, quality = 'MEDIUM', onCameraView, onFail }) {
  const [failed, setFailed] = useState(false)
  const [mobile, setMobile] = useState(() => window.innerWidth <= 768 || window.innerHeight < 460)

  useEffect(() => {
    const resize = () => setMobile(window.innerWidth <= 768 || window.innerHeight < 460)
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
        <ContextGuard setFailed={setFailed} />
        <Suspense fallback={null}>
          <StudioScene
            mobile={mobile}
            lampOn={lampOn}
            setLampOn={setLampOn}
          quality={quality}
            onCameraView={onCameraView}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
