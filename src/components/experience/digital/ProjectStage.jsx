import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import HabitPhone from './HabitPhone'
import DaabacoPrinter from './DaabacoPrinter'
import AutomationNetwork from './AutomationNetwork'
import { documentTexture } from './textures'
import { world, phase } from '../../../utils/world'

const PARTICLE_COUNT = 20
const MODEL_SCALE = [1.02, 0.92, 0.9]

export default function ProjectStage() {
  const root = useRef()
  const wraps = useRef([])
  const docFx = useRef()
  const docMat = useRef()
  const docMap = useRef('brief')
  const particles = useRef([])
  const brief = useMemo(() => documentTexture('brief'), [])
  const printed = useMemo(() => documentTexture('printed'), [])
  const particleSeeds = useMemo(() => Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const a = Math.sin(i * 12.9898 + 4.1) * 43758.5453
    const b = Math.sin(i * 78.233 + 1.7) * 24634.6345
    const ra = a - Math.floor(a)
    const rb = b - Math.floor(b)
    const rc = (Math.sin(i * 39.346 + 2.9) * 17353.123)
    const rr = rc - Math.floor(rc)
    return {
      sx: (ra - 0.5) * 0.55,
      sy: (rb - 0.5) * 0.42,
      sz: (rr - 0.5) * 0.3,
      ex: (rb - 0.5) * 0.95,
      ey: (ra - 0.5) * 1.35,
      bend: (rr - 0.5) * 1.2,
      gold: i % 3 === 0,
    }
  }), [])

  useFrame(() => {
    const active = !world.reduced && world.active === 'projects'
    if (!root.current) return
    root.current.visible = active
    if (!active) {
      if (docFx.current) docFx.current.visible = false
      return
    }
    const pl = world.projectLocal
    const index = Math.max(0, Math.min(2, world.project))
    const enter = phase(pl, 0, 0.14)
    const exit = 1 - phase(pl, 0.9, 1)
    const envelope = (0.78 + 0.22 * enter) * (0.9 + 0.1 * exit)
    const tilt = (1 - enter) * 0.4 - (1 - exit) * 0.28

    for (let i = 0; i < 3; i++) {
      const wrap = wraps.current[i]
      if (!wrap) continue
      const visible = i === index
      wrap.visible = visible
      if (visible) {
        const scale = MODEL_SCALE[i] * envelope
        wrap.scale.setScalar(scale)
        wrap.rotation.y = tilt
        wrap.rotation.x = (1 - enter) * 0.08
        wrap.position.y = (1 - enter) * -0.18 + (1 - exit) * 0.1
      }
    }

    // Transition effects between projects (reversible, driven by projectLocal).
    let showDoc = false
    if (index === 0 && pl > 0.9) {
      const f = phase(pl, 0.9, 1)
      showDoc = true
      if (docFx.current) {
        if (docMap.current !== 'brief') {
          docMap.current = 'brief'
          if (docMat.current) docMat.current.map = brief
        }
        docFx.current.visible = true
        docFx.current.position.set(
          THREE.MathUtils.lerp(0.0, -0.24, f),
          THREE.MathUtils.lerp(0.1, 0.86, f) + Math.sin(Math.PI * f) * 0.55,
          THREE.MathUtils.lerp(0.55, -0.2, f) + Math.sin(Math.PI * f) * 0.35,
        )
        docFx.current.rotation.set(
          THREE.MathUtils.lerp(-0.05, -1.42, f),
          THREE.MathUtils.lerp(-0.18, -0.05, f),
          Math.sin(Math.PI * f) * 0.22,
        )
        const s = 0.8 - 0.16 * f
        docFx.current.scale.setScalar(s)
        if (docMat.current) docMat.current.opacity = 1 - phase(f, 0.76, 1)
      }
    } else if (index === 1 && pl > 0.9) {
      const f = phase(pl, 0.9, 1)
      showDoc = true
      if (docFx.current) {
        if (docMap.current !== 'printed') {
          docMap.current = 'printed'
          if (docMat.current) docMat.current.map = printed
        }
        docFx.current.visible = true
        docFx.current.position.set(0.04, -0.26 - f * 0.2, 0.62 + f * 0.1)
        docFx.current.rotation.set(-0.35 + f * 0.2, f * 1.6, 0)
        docFx.current.scale.setScalar(1 - 0.5 * f)
        if (docMat.current) docMat.current.opacity = 1 - phase(f, 0.68, 1)
      }
    }
    if (!showDoc) {
      if (docFx.current) docFx.current.visible = false
      if (docMap.current !== 'brief' && docMat.current) {
        docMap.current = 'brief'
        docMat.current.map = brief
      }
    }

    const particlesOn = index === 1 && pl > 0.9
    const pf = particlesOn ? phase(pl, 0.9, 1) : 0
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const mesh = particles.current[i]
      if (!mesh) continue
      if (!particlesOn || pf <= 0 || pf >= 1) {
        mesh.visible = false
        continue
      }
      const seed = particleSeeds[i]
      const sx = 0.04 + seed.sx
      const sy = -0.55 + seed.sy
      const sz = 0.62 + seed.sz
      mesh.visible = true
      mesh.position.set(
        THREE.MathUtils.lerp(sx, seed.ex, pf) + Math.sin(Math.PI * pf) * seed.bend * 0.4,
        THREE.MathUtils.lerp(sy, seed.ey, pf) + Math.sin(Math.PI * pf) * 0.35,
        THREE.MathUtils.lerp(sz, 0.12, pf) + Math.sin(Math.PI * pf) * 0.3,
      )
      const s = (0.55 + Math.sin(Math.PI * pf) * 0.85) * (1 - phase(pf, 0.9, 1))
      mesh.scale.setScalar(s)
    }
  })

  return (
    <group ref={root} name="ProjectStage" position={[2.02, 3.16, -2.55]} visible={false}>
      <pointLight position={[0.9, 0.9, 2.6]} color="#72e1c1" intensity={15} distance={7.5} decay={2} />
      <pointLight position={[-0.9, 0.2, 1.6]} color="#ffcd75" intensity={6} distance={5.5} decay={2} />
      <directionalLight position={[2, 4, 5]} intensity={0.7} color="#cfe9ee" />

      <group ref={(node) => { wraps.current[0] = node }}>
        <HabitPhone />
      </group>
      <group ref={(node) => { wraps.current[1] = node }}>
        <DaabacoPrinter />
      </group>
      <group ref={(node) => { wraps.current[2] = node }}>
        <AutomationNetwork />
      </group>

      {/* Project-to-project transition document */}
      <mesh ref={docFx} visible={false} position={[0, 0.2, 0.5]}>
        <planeGeometry args={[0.78, 1.04]} />
        <meshBasicMaterial ref={docMat} map={brief} transparent opacity={1} side={2} toneMapped={false} />
      </mesh>

      {/* Printed document dissolving into data particles (Daabaco → AI network) */}
      {particleSeeds.map((seed, i) => (
        <mesh key={i} ref={(node) => { particles.current[i] = node }} visible={false}>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshBasicMaterial color={seed.gold ? '#ffcd75' : '#72e1c1'} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}
