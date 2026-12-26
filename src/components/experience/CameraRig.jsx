import { useEffect, useRef } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { cameraPositions } from '../../config/cameraPositions'

export default function CameraRig({ mobile }) {
  const { camera } = useThree()
  const target = useRef(new THREE.Vector3())
  const progress = useRef(0)
  const viewOverride = useRef(null)
  useEffect(() => {
    const home = mobile
      ? { position: [7.4, 3.9, 9.8], target: [1.1, 2.2, -.8] }
      : cameraPositions.STUDIO_HOME
    target.current.set(...home.target)
    const event = (event) => {
      const next = mobile && event.detail === 'STUDIO_HOME'
        ? { position: [7.4, 3.9, 9.8], target: [1.1, 2.2, -.8] }
        : cameraPositions[event.detail] || cameraPositions.STUDIO_HOME
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        camera.position.set(...next.position)
        target.current.set(...next.target)
        camera.lookAt(target.current)
        return
      }
      viewOverride.current = next
    }
    window.addEventListener('studio-camera', event)
    const scroll = (scrollEvent) => { progress.current = scrollEvent.detail; viewOverride.current = null }
    window.addEventListener('cinematic-progress', scroll)
    return () => {
      window.removeEventListener('studio-camera', event)
      window.removeEventListener('cinematic-progress', scroll)
    }
  }, [camera, mobile])

  useFrame((_, delta) => {
    const p = progress.current
    const keyframes = mobile
      ? [
          { at: 0, position: [7.4,3.9,9.8], target: [1.1,2.2,-.8] },
          { at: .24, position: [-.8,3.1,5.2], target: [-2.65,2.55,-.1] },
          { at: .5, position: [2.4,3.0,6.2], target: [1.0,2.5,-.4] },
          { at: .78, position: [5.2,3.8,7.4], target: [1.0,3.15,-.15] },
          { at: 1, position: [5.7,3.1,6.2], target: [3.1,1.9,.7] },
        ]
      : [
          { at: 0, position: [8.6,4.8,10.8], target: [1.2,2.25,-1.1] },
          { at: .24, position: [-.8,3.45,5.4], target: [-2.65,2.55,-.1] },
          { at: .5, position: [2.4,3.2,6.2], target: [1.0,2.5,-.4] },
          { at: .78, position: [5.2,3.8,7.4], target: [1.0,3.15,-.15] },
          { at: 1, position: [5.7,3.1,6.2], target: [3.1,1.9,.7] },
        ]
    let desired = keyframes[0]
    if (viewOverride.current) {
      desired = viewOverride.current
    } else {
      let index = 0
      while (index < keyframes.length - 1 && p >= keyframes[index + 1].at) index++
      const next = keyframes[Math.min(index + 1, keyframes.length - 1)]
      const current = keyframes[index]
      const span = Math.max(.001, next.at - current.at)
      const t = THREE.MathUtils.smoothstep((p - current.at) / span, 0, 1)
      desired = {
        position: current.position.map((value, i) => THREE.MathUtils.lerp(value, next.position[i], t)),
        target: current.target.map((value, i) => THREE.MathUtils.lerp(value, next.target[i], t)),
      }
    }
    const damping = 1 - Math.exp(-delta * 3)
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desired.position[0], damping)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, desired.position[1], damping)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, desired.position[2], damping)
    target.current.x = THREE.MathUtils.lerp(target.current.x, desired.target[0], damping)
    target.current.y = THREE.MathUtils.lerp(target.current.y, desired.target[1], damping)
    target.current.z = THREE.MathUtils.lerp(target.current.z, desired.target[2], damping)
    camera.lookAt(target.current)
  })
  return null
}
