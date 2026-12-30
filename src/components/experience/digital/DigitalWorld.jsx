import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { identityMaps } from '../textures/identity'
import { world, localOf, phase, digitalActive, digitalPresence, RETURN } from '../../../utils/world'

const loadTechnologyUniverse = () => import('./TechnologyUniverse')
const loadProjectStage = () => import('./ProjectStage')
const loadJourneyPath = () => import('./JourneyPath')
const TechnologyUniverse = lazy(loadTechnologyUniverse)
const ProjectStage = lazy(loadProjectStage)
const JourneyPath = lazy(loadJourneyPath)

function makeParticles(count = 170) {
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)
  const teal = new THREE.Color('#72e1c1')
  const gold = new THREE.Color('#ffcd75')
  const seeds = []
  for (let i = 0; i < count; i++) {
    const a = Math.sin(i * 12.9898 + 2.1) * 43758.5453
    const b = Math.sin(i * 78.233 + 9.7) * 24634.6345
    const c = Math.sin(i * 39.346 + 5.3) * 17353.123
    const r1 = a - Math.floor(a)
    const r2 = b - Math.floor(b)
    const r3 = c - Math.floor(c)
    const x = (r1 - 0.5) * 17
    const y = 0.3 + r2 * 8.6
    const z = -5.6 + r3 * 6.4
    positions[i * 3] = x
    positions[i * 3 + 1] = y
    positions[i * 3 + 2] = z
    const color = i % 5 === 0 ? gold : teal
    colors[i * 3] = color.r
    colors[i * 3 + 1] = color.g
    colors[i * 3 + 2] = color.b
    seeds.push({ x, y, z, speed: 0.15 + r1 * 0.5, phase: r2 * Math.PI * 2, amp: 0.12 + r3 * 0.25 })
  }
  return { positions, colors, seeds, count }
}

export default function DigitalWorld({ quality = 'MEDIUM' }) {
  const [chapter, setChapter] = useState(world.active)
  const root = useRef()
  const intro = useRef()
  const introRole = useRef()
  const introSub = useRef()
  const mark = useRef()
  const backdrop = useRef()
  const grid = useRef()
  const points = useRef()
  const maps = useMemo(() => identityMaps(), [])
  const particleData = useMemo(() => makeParticles(quality === 'LOW' ? 70 : quality === 'HIGH' ? 170 : 120), [quality])
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(particleData.positions.slice(), 3))
    geo.setAttribute('color', new THREE.BufferAttribute(particleData.colors, 3))
    return geo
  }, [particleData])
  const gridMat = useRef()

  useEffect(() => {
    const warmNextChapter = () => {
      if (world.active === 'about' && localOf('about') >= 0.4) loadTechnologyUniverse()
      if (world.active === 'services' && localOf('services') >= 0.45) loadProjectStage()
      if (world.active === 'projects' && localOf('projects') >= 0.75) loadJourneyPath()
    }
    const onChapter = (event) => {
      setChapter(event.detail)
      if (event.detail === 'about') loadTechnologyUniverse()
      if (event.detail === 'services') loadProjectStage()
      if (event.detail === 'projects') loadJourneyPath()
    }
    window.addEventListener('world-chapter', onChapter)
    window.addEventListener('cinematic-progress', warmNextChapter)
    warmNextChapter()
    return () => {
      window.removeEventListener('world-chapter', onChapter)
      window.removeEventListener('cinematic-progress', warmNextChapter)
    }
  }, [])

  useFrame((state) => {
    if (!root.current) return
    const presence = digitalPresence()
    const active = digitalActive()
    root.current.visible = active
    if (!active) return

    const t = state.clock.elapsedTime
    const entryLocal = localOf('entry')
    const backLocal = localOf('return')
    const inEntry = world.active === 'entry' || entryLocal < 1
    const inReturn = backLocal > 0 && backLocal < RETURN.swap + 0.05

    const introIn = inEntry ? 1-phase(entryLocal,.86,.93)
      : inReturn ? phase(backLocal,.06,.15) : 0
    const aspect = state.camera.aspect
    if (intro.current) {
      intro.current.material.opacity = introIn
      intro.current.scale.setScalar(Math.min(1,aspect/1.35))
    }
    if (introRole.current) introRole.current.material.opacity = introIn
    if (introSub.current) introSub.current.material.opacity = introIn
    if (backdrop.current) backdrop.current.material.opacity = 0.12 + presence * 0.24
    if (mark.current) {
      mark.current.material.opacity = introIn
      mark.current.scale.setScalar(Math.min(1,aspect*1.2))
    }
    if (gridMat.current) gridMat.current.opacity = 0.1 * Math.sin(Math.PI * Math.min(1, presence))

    // Slow floating data motes.
    const attr = geometry.getAttribute('position')
    const { seeds } = particleData
    for (let i = 0; i < seeds.length; i++) {
      const seed = seeds[i]
      attr.array[i * 3] = seed.x + Math.sin(t * seed.speed + seed.phase) * seed.amp
      attr.array[i * 3 + 1] = seed.y + Math.sin(t * seed.speed * 0.7 + seed.phase) * seed.amp * 0.8
      attr.array[i * 3 + 2] = seed.z
    }
    attr.needsUpdate = true
    if (points.current) points.current.material.opacity = 0.5 + Math.sin(t * 0.8) * 0.1
  })

  return (
    <group ref={root} name="DigitalWorld" visible={false}>

      {/* Shared wallpaper backdrop — identical texture to the laptop display. */}
      <mesh ref={backdrop} position={[0, 3.2, -6]} name="WorldBackdrop">
        <planeGeometry args={[16, 9.3]} />
        <meshBasicMaterial map={maps.background} transparent opacity={0.12} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, 3.2, -5.96]} name="WorldBackdropGlow">
        <planeGeometry args={[16, 9.3]} />
        <meshBasicMaterial color="#03131d" transparent opacity={0.12} toneMapped={false} />
      </mesh>

      {/* Monogram mark and intro title bridging the screen portal. */}
      <mesh ref={mark} position={[0, 5.04, -5.985]} name="WorldMark">
        <planeGeometry args={[2.475, 1.89]} />
        <meshBasicMaterial map={maps.mark} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={intro} position={[0, 2.855, -5.986]} name="WorldIntro">
        <planeGeometry args={[14.85, 1.65]} />
        <meshBasicMaterial map={maps.intro} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={introRole} position={[0, 2.1, -5.985]} name="WorldIntroRole">
        <planeGeometry args={[12.8, 0.86]} />
        <meshBasicMaterial map={maps.title} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={introSub} position={[0, 1.55, -5.985]} name="WorldIntroSub">
        <planeGeometry args={[8.4, 0.58]} />
        <meshBasicMaterial map={maps.introSub} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Ground plane and faint moving grid for spatial depth. */}
      <mesh position={[0, -0.35, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#04131c" roughness={0.55} metalness={0.35} />
      </mesh>
      <gridHelper ref={grid} args={[46, 46, '#2a9aa0', '#185760']} position={[0, -0.34, -1]}>
        <lineBasicMaterial ref={gridMat} attach="material" color="#2a9aa0" transparent opacity={0.1} depthWrite={false} />
      </gridHelper>

      <points ref={points} geometry={geometry}>
        <pointsMaterial
          size={0.055}
          vertexColors
          transparent
          opacity={0.55}
          sizeAttenuation
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <Suspense fallback={null}>
        {chapter === 'skills' && <TechnologyUniverse />}
        {chapter === 'projects' && <ProjectStage />}
        {chapter === 'journey' && <JourneyPath />}
      </Suspense>
    </group>
  )
}
