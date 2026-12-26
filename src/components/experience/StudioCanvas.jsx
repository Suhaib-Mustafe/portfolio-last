import { Suspense, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import StudioScene from './StudioScene'
import SceneFallback from './SceneFallback'

export default function StudioCanvas({ lampOn, setLampOn, disable3D, onCameraView }) {
  const [failed, setFailed] = useState(false)
  const [mobile, setMobile] = useState(() => window.innerWidth < 760)

  useEffect(() => {
    const resize = () => setMobile(window.innerWidth < 760)
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  if (disable3D || failed) return <SceneFallback />

  return (
    <div
      className="studio-canvas"
      onContextMenu={(event) => event.prevent()}
      aria-label="Interactive 3D model of Suhaib's midnight developer studio"
    >
      <Canvas
        shadows={mobile ? false : 'soft'}
        dpr={mobile ? [1, 1.25] : [1, 1.75]}
        gl={{ antialias: !mobile, alpha: false, powerPreference: 'high-performance' }}
        camera={{ position: mobile ? [7.4, 3.9, 9.8] : [8.6, 4.8, 10.8], fov: mobile ? 38 : 34 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.22
          gl.outputColorSpace = THREE.SRGBColorSpace
          gl.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault()
            setFailed(true)
          })
        }}
        fallback={<SceneFallback />}
      >
        <Suspense fallback={null}>
          <StudioScene
            mobile={mobile}
            lampOn={lampOn}
            setLampOn={setLampOn}
            onCameraView={onCameraView}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
