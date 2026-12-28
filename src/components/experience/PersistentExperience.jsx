import { lazy, Suspense, useEffect, useState } from 'react'
import { detectQuality, readGraphicsQuality, writeGraphicsQuality } from '../../utils/graphicsQuality'
import SceneFallback from './SceneFallback'

const StudioCanvas = lazy(() => import('./StudioCanvas'))

export default function PersistentExperience({ onFallbackChange }) {
  const [lampOn, setLampOn] = useState(true)
  const [disable3D, setDisable3D] = useState(() => localStorage.getItem('suhaib-3d') === 'off')
  const [failed, setFailed] = useState(false)
  const [quality, setQuality] = useState(() => {
    const saved = readGraphicsQuality()
    if (saved) return saved
    if (localStorage.getItem('suhaib-3d') === 'off') return 'STATIC'
    const cores = navigator.hardwareConcurrency || 8
    const memory = navigator.deviceMemory || 8
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return detectQuality({ cores, memory, width: window.innerWidth, reducedMotion: reduced })
  })

  useEffect(() => {
    writeGraphicsQuality(quality)
    localStorage.setItem('suhaib-3d', quality === 'STATIC' || disable3D ? 'off' : 'on')
  }, [quality, disable3D])

  useEffect(() => {
    localStorage.setItem('suhaib-3d', disable3D ? 'off' : 'on')
  }, [disable3D])

  useEffect(() => {
    onFallbackChange?.(disable3D || failed || quality === 'STATIC')
  }, [disable3D, failed, quality, onFallbackChange])

  return (
    <>
      <div className="experience-layer">
        {!disable3D && !failed && quality !== 'STATIC' ? (
          <Suspense fallback={<SceneFallback />}>
            <StudioCanvas
              lampOn={lampOn}
              setLampOn={setLampOn}
              disable3D={false}
              quality={quality}
              onFail={setFailed}
              onCameraView={(view) => window.dispatchEvent(new CustomEvent('studio-camera', { detail: view }))}
            />
          </Suspense>
        ) : <SceneFallback />}
      </div>
      <div className="scene-controls persistent-controls" aria-label="3D scene controls">
        <button type="button" onClick={() => setLampOn((value) => !value)}>{lampOn ? 'Lamp off' : 'Lamp on'}</button>
        <button
          type="button"
          onClick={() => {
            if (quality === 'STATIC') setQuality('MEDIUM')
            else setDisable3D((value) => !value)
          }}
          aria-pressed={disable3D}
        >
          {disable3D ? 'Enable 3D' : 'Disable 3D'}
        </button>
        <label className="quality-control">
          <span>Quality</span>
          <select value={quality} onChange={(event) => setQuality(event.target.value)} aria-label="Graphics quality">
            {['HIGH', 'MEDIUM', 'LOW', 'STATIC'].map((level) => <option key={level} value={level}>{level[0] + level.slice(1).toLowerCase()}</option>)}
          </select>
        </label>
      </div>
    </>
  )
}
