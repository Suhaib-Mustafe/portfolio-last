import { Component, lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { detectQuality, readGraphicsQuality, writeGraphicsQuality } from '../../utils/graphicsQuality'
import SceneFallback from './SceneFallback'

const StudioCanvas = lazy(() => import('./StudioCanvas'))

class CanvasBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) {
    console.error('3D unavailable', error)
    this.props.onFail(true)
  }
  render() { return this.state.failed ? null : this.props.children }
}

export default function PersistentExperience({ onFallbackChange }) {
  const [lampOn, setLampOn] = useState(true)
  const [failed, setFailed] = useState(false)
  const [canvasReady, setCanvasReady] = useState(false)
  const handleCanvasReady = useCallback(() => setCanvasReady(true), [])
  const handleCanvasFailure = useCallback((value) => {
    if (value) setCanvasReady(false)
    setFailed(value)
  }, [])
  const [quality, setQuality] = useState(() => {
    const saved = readGraphicsQuality()
    if (saved) return saved
    if (localStorage.getItem('suhaib-3d') === 'off') return 'STATIC'
    const cores = navigator.hardwareConcurrency || 8
    const memory = navigator.deviceMemory || 8
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return detectQuality({ cores, memory, width: document.documentElement.clientWidth, reducedMotion: reduced })
  })

  useEffect(() => {
    writeGraphicsQuality(quality)
    localStorage.setItem('suhaib-3d', quality === 'STATIC' ? 'off' : 'on')
  }, [quality])

  const isStatic = failed || quality === 'STATIC'
  useEffect(() => {
    onFallbackChange?.(isStatic)
  }, [isStatic, onFallbackChange])

  const selectQuality = (next) => {
    if (isStatic || next === 'STATIC') setCanvasReady(false)
    setFailed(false)
    setQuality(next)
  }

  return (
    <>
      <div className="experience-layer">
        {!isStatic ? (
          <>
            {!canvasReady && <div className="studio-preview"><SceneFallback /></div>}
            <CanvasBoundary onFail={handleCanvasFailure}>
              <Suspense fallback={null}>
                <StudioCanvas
                  lampOn={lampOn}
                  setLampOn={setLampOn}
                  disable3D={false}
                  quality={quality}
                  onFail={handleCanvasFailure}
                  onReady={handleCanvasReady}
                  onCameraView={(view) => window.dispatchEvent(new CustomEvent('studio-camera', { detail: view }))}
                />
              </Suspense>
            </CanvasBoundary>
          </>
        ) : <SceneFallback />}
      </div>
      <div className="scene-controls persistent-controls" aria-label="3D scene controls">
        <button disabled={isStatic} type="button" onClick={() => setLampOn((value) => !value)}>{lampOn ? 'Lamp off' : 'Lamp on'}</button>
        <button
          type="button"
          onClick={() => selectQuality(isStatic ? 'MEDIUM' : 'STATIC')}
          aria-pressed={isStatic}
        >
          {isStatic ? 'Enable 3D' : 'Disable 3D'}
        </button>
        <label className="quality-control">
          <span>Quality</span>
          <select value={isStatic ? "STATIC" : quality} onChange={event => selectQuality(event.target.value)} aria-label="Graphics quality">
            {['HIGH', 'MEDIUM', 'LOW', 'STATIC'].map((level) => <option key={level} value={level}>{level[0] + level.slice(1).toLowerCase()}</option>)}
          </select>
        </label>
      </div>
    </>
  )
}
