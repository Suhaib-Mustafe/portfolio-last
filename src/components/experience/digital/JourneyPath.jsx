import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { journey } from '../../../data/journey'
import { journeyLabelTexture, journeyYearTexture } from './textures'
import { world, localOf, phase } from '../../../utils/world'

const POINTS = [
  new THREE.Vector3(4.35, 4.55, 0.9),
  new THREE.Vector3(4.05, 3.85, -1.1),
  new THREE.Vector3(5.45, 3.15, -3.1),
  new THREE.Vector3(5.75, 2.75, -5.1),
  new THREE.Vector3(6.55, 3.35, -7.2),
]

export default function JourneyPath() {
  const root = useRef()
  const tubeMat = useRef()
  const head = useRef()
  const pulse = useRef()
  const markers = useRef([])
  const years = useRef([])
  const cores = useRef([])
  const rings = useRef([])
  const glows = useRef(journey.map(() => 0))

  const data = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(POINTS, false, 'catmullrom', 0.4)
    const tube = new THREE.TubeGeometry(curve, 140, 0.02, 6, false)
    const samples = curve.getPoints(220)
    const stops = POINTS.map((point) => {
      let best = 0
      let bestDistance = Infinity
      samples.forEach((sample, i) => {
        const d = sample.distanceToSquared(point)
        if (d < bestDistance) { bestDistance = d; best = i }
      })
      return best / (samples.length - 1)
    })
    return {
      curve,
      tube,
      stops,
      labels: journey.map((item) => journeyLabelTexture(item)),
      years: journey.map((item) => journeyYearTexture(item.period)),
    }
  }, [])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const inJourney = world.active === 'journey' && !world.reduced
    const inReturn = world.active === 'return' && localOf('return') < 0.05
    const active = inJourney || inReturn
    if (!root.current) return
    root.current.visible = active
    if (!active) return
    const local = inJourney ? localOf('journey') : 1
    const enter = inJourney ? phase(local, 0, 0.12) : 1
    root.current.scale.setScalar(0.9 + 0.1 * enter)
    root.current.position.y = Math.sin(t * 0.6) * 0.04

    const progress = phase(local, 0.02, 0.94)
    const total = data.tube.index.count
    data.tube.setDrawRange(0, Math.max(0, Math.floor((total * progress) / 6) * 6))
    if (tubeMat.current) tubeMat.current.opacity = 0.18 + progress * 0.45

    if (head.current) {
      const visible = inJourney && progress > 0.005 && progress < 0.995
      head.current.visible = visible
      if (visible) {
        data.curve.getPointAt(Math.min(0.999, progress), head.current.position)
        const s = 1 + Math.sin(t * 6) * 0.18
        head.current.scale.setScalar(s)
      }
    }
    if (pulse.current) {
      pulse.current.visible = inJourney
      if (inJourney) {
        const u = (t * 0.045) % 1
        data.curve.getPointAt(u, pulse.current.position)
        pulse.current.scale.setScalar(0.75 + Math.sin(u * Math.PI) * 0.45)
      }
    }

    for (let i = 0; i < journey.length; i++) {
      const stop = data.stops[i]
      const reached = progress >= stop - 0.015
      const glow = THREE.MathUtils.damp(glows.current[i], reached ? 1 : 0, 5, delta)
      glows.current[i] = glow
      const group = markers.current[i]
      if (group) {
        group.position.y = POINTS[i].y + Math.sin(t * 1.05 + i * 1.4) * 0.05
        group.scale.setScalar(0.9 + glow * 0.18)
      }
      const core = cores.current[i]
      if (core) core.emissiveIntensity = 0.35 + glow * 2.6
      const ring = rings.current[i]
      if (ring) {
        ring.opacity = 0.32 + glow * 0.58
      }
      const year = years.current[i]
      if (year) year.material.opacity = 0.42 + glow * 0.58
    }
  })

  return (
    <group ref={root} name="JourneyPath" visible={false}>
      <mesh geometry={data.tube}>
        <meshBasicMaterial ref={tubeMat} color="#72e1c1" transparent opacity={0.3} toneMapped={false} />
      </mesh>

      <mesh ref={head} visible={false}>
        <sphereGeometry args={[0.085, 14, 12]} />
        <meshBasicMaterial color="#ffcd75" toneMapped={false} />
      </mesh>
      <mesh ref={pulse} visible={false}>
        <sphereGeometry args={[0.05, 10, 8]} />
        <meshBasicMaterial color="#fff0c4" transparent opacity={0.8} toneMapped={false} />
      </mesh>

      {journey.map((item, i) => {
        const planned = item.status === 'planned' || item.status === 'future'
        return (
          <group key={item.title} position={POINTS[i]}>
            <group ref={(node) => { markers.current[i] = node }}>
              <mesh>
                <sphereGeometry args={[0.24, 16, 12]} />
                <meshBasicMaterial color="#ffcd75" transparent opacity={0.12} toneMapped={false} />
              </mesh>
              <mesh>
                <octahedronGeometry args={[planned ? 0.14 : 0.17, 0]} />
                <meshStandardMaterial
                  ref={(node) => { cores.current[i] = node }}
                  color={planned ? '#6d5a34' : '#ffcd75'}
                  emissive="#ffcd75"
                  emissiveIntensity={0.4}
                  roughness={0.25}
                  metalness={0.5}
                  toneMapped={false}
                />
              </mesh>
              <mesh>
                <torusGeometry args={[0.36, 0.022, 8, 48]} />
                <meshBasicMaterial
                  ref={(node) => { rings.current[i] = node }}
                  color="#ffcd75"
                  transparent
                  opacity={0.4}
                  toneMapped={false}
                />
              </mesh>
              {planned && (
                <mesh>
                  <torusGeometry args={[0.48, 0.012, 8, 48]} />
                  <meshBasicMaterial color="#ffcd75" transparent opacity={0.35} toneMapped={false} />
                </mesh>
              )}
            </group>
            <sprite ref={(node) => { years.current[i] = node }} position={[-0.72, 0.34, 0.02]} scale={[1.72, 1.01, 1]}>
              <spriteMaterial map={data.years[i]} transparent opacity={0.4} depthWrite={false} toneMapped={false} />
            </sprite>
            <sprite position={[0.1, -0.62, 0.04]} scale={[1.78, 0.484, 1]}>
              <spriteMaterial map={data.labels[i]} transparent opacity={0.96} depthWrite={false} toneMapped={false} />
            </sprite>
          </group>
        )
      })}
    </group>
  )
}
