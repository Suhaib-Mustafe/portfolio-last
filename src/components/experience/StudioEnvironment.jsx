import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal, useThree } from '@react-three/fiber'
import { HalfFloatType, Scene, WebGLCubeRenderTarget } from 'three'
import { Lightformer } from '@react-three/drei'

function attachEnvironment(gl, scene, environmentScene, camera, target) {
  const previousEnvironment = scene.environment
  const previousIntensity = scene.environmentIntensity
  const autoClear = gl.autoClear
  gl.autoClear = true
  camera.update(gl, environmentScene)
  gl.autoClear = autoClear
  scene.environment = target.texture
  scene.environmentIntensity = 0.42
  return () => {
    scene.environment = previousEnvironment
    scene.environmentIntensity = previousIntensity
  }
}

export default function StudioEnvironment() {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const camera = useRef(null)
  const [environmentScene] = useState(() => new Scene())
  const target = useMemo(() => {
    const renderTarget = new WebGLCubeRenderTarget(64)
    renderTarget.texture.type = HalfFloatType
    return renderTarget
  }, [])

  useLayoutEffect(() => {
    return attachEnvironment(gl, scene, environmentScene, camera.current, target)
  }, [environmentScene, gl, scene, target])

  useEffect(() => () => target.dispose(), [target])

  return createPortal(
    <>
      <Lightformer position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[9, 4, 1]} intensity={3} />
      <Lightformer position={[-4, 2, 5]} scale={[5, 3, 1]} intensity={2} color="#c3ddff" />
      <cubeCamera ref={camera} args={[0.1, 1000, target]} />
    </>,
    environmentScene,
  )
}
