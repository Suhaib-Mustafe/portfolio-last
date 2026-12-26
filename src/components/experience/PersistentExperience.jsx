import { lazy, Suspense, useEffect, useState } from 'react'

const StudioCanvas = lazy(() => import('./StudioCanvas'))

export default function PersistentExperience() {
  const [lampOn, setLampOn] = useState(true)
  const [disable3D, setDisable3D] = useState(() => localStorage.getItem('suhaib-3d') === 'off')

  useEffect(() => {
    localStorage.setItem('suhaib-3d', disable3D ? 'off' : 'on')
  }, [disable3D])

  return (
    <div className="experience-layer">
      <Suspense fallback={null}>
        <StudioCanvas
          lampOn={lampOn}
          setLampOn={setLampOn}
          disable3D={disable3D}
          onCameraView={(view) => window.dispatchEvent(new CustomEvent('studio-camera', { detail: view }))}
        />
      </Suspense>
      <div className="scene-controls persistent-controls" aria-label="3D scene controls">
        <button type="button" onClick={() => setLampOn((value) => !value)}>{lampOn ? 'Lamp off' : 'Lamp on'}</button>
        <button type="button" onClick={() => setDisable3D((value) => !value)} aria-pressed={disable3D}>{disable3D ? 'Enable 3D' : 'Disable 3D'}</button>
      </div>
    </div>
  )
}
