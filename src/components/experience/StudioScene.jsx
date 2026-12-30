import { timeline } from '../../utils/hinge'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { digitalPresence, endingStrength, world } from '../../utils/world'
import CameraRig from './CameraRig'
import StudioEnvironment from './StudioEnvironment'
import Desk from './objects/Desk'
import Monitor from './objects/Monitor'
import Laptop from './objects/Laptop'
import Keyboard from './objects/Keyboard'
import Mouse from './objects/Mouse'
import CoffeeMug from './objects/CoffeeMug'
import DeskLamp from './objects/DeskLamp'
import Plant from './objects/Plant'
import Smartphone from './objects/Smartphone'
import Window from './objects/Window'
import CitySkyline from './objects/CitySkyline'
import OfficeChair from './objects/OfficeChair'
import EducationWall from './EducationWall'

const STUDIO_BG = new THREE.Color('#071923')
const DIGITAL_BG = new THREE.Color('#03131d')
const WARM_BG = new THREE.Color('#0d1d24')

export default function StudioScene({ mobile, lampOn, setLampOn, onCameraView, quality = 'MEDIUM' }) {
  const [DigitalWorld, setDigitalWorld] = useState(null)
  const display = useRef()
  const motion = useRef(timeline.chapter)
  const bg = useRef(STUDIO_BG.clone())
  const warm = useRef()
  const sun = useRef()
  const shadowState = useRef({ opening: -1, projects: false })

  // Camera movement alone doesn't change this fixed light's depth map.
  // Run after the laptop's -2 frame callback, before Fiber draws.
  useFrame(() => {
    if (!sun.current?.castShadow) return
    const prev = shadowState.current
    const projects = world.active === 'projects'
    if (projects || prev.projects || prev.opening !== motion.current) {
      sun.current.shadow.needsUpdate = true
      prev.opening = motion.current
      prev.projects = projects
    }
  })
  useEffect(() => {
    shadowState.current.opening = -1
    if (sun.current) sun.current.shadow.needsUpdate = true
  }, [mobile, quality])

  const ending = useRef(0)
  const navy = useMemo(() => new THREE.MeshStandardMaterial({ color: '#102833', roughness: .46, metalness: .12 }), [])

  useEffect(() => {
    let requested = false
    let cancelled = false
    const preloadDigitalWorld = () => {
      if (requested) return
      requested = true
      import('./digital/DigitalWorld')
        .then(({ default: Scene }) => { if (!cancelled) setDigitalWorld(() => Scene) })
        .catch((error) => {
          console.error('Unable to load the digital 3D scene.', error)
        })
    }
    const onScroll = () => {
      const track = document.querySelector('.world-track')
      if (track && window.scrollY >= track.offsetTop - window.innerHeight * 0.75) {
        preloadDigitalWorld()
      }
    }
    const onChapter = (event) => {
      if (event.detail !== 'entry' || window.scrollY >= (document.querySelector('.world-track')?.offsetTop || 0) - window.innerHeight * 0.75) {
        preloadDigitalWorld()
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('world-chapter', onChapter)
    onScroll()
    return () => {
      cancelled = true
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('world-chapter', onChapter)
    }
  }, [])

  useFrame(({ scene }, delta) => {
    // The room stays present while chapter projections and lighting evolve.
    const presence = world.reduced ? 0 : digitalPresence()
    const warmTarget = endingStrength()
    ending.current = world.reduced ? warmTarget : THREE.MathUtils.damp(ending.current, warmTarget, 3, delta)
    if (warm.current) warm.current.intensity = 1.5 + ending.current * 13
    const target = bg.current.copy(STUDIO_BG).lerp(DIGITAL_BG, presence)
    target.lerp(WARM_BG, ending.current * 0.55 * (1 - presence))
    scene.background = target
    if (scene.fog) {
      scene.fog.color.copy(target)
      scene.fog.near = 18 + presence * 4
      scene.fog.far = 46 - presence * 6
    }
  }, -4)

  return (
    <>
      <fog attach="fog" args={['#071923', 18, 46]} />
      <group name="StudioSet">
        <color attach="background" args={['#071923']} />
        <ambientLight intensity={1.18} color="#bddae0" />
        <hemisphereLight intensity={.92} color="#b5dee4" groundColor="#091016" />
        <directionalLight ref={sun} shadow-autoUpdate={false} position={[-5, 9, 6]} intensity={1.7} color="#91cbd4" castShadow={!mobile && quality !== 'LOW'} shadow-mapSize={[mobile ? 512 : 1024, mobile ? 512 : 1024]} shadow-bias={-.00008} />
        <DeskLamp lampOn={lampOn} setLampOn={setLampOn} />
        <pointLight position={[4.28, 3.2, -1]} intensity={lampOn ? 19 : 1} distance={8} decay={2} color="#ffd18a" />
        <pointLight position={[1.15, 3.2, .1]} intensity={5} distance={6} decay={2} color="#72e1c1" />
        <pointLight ref={warm} position={[0.6, 4.6, 5.2]} intensity={1.5} distance={18} decay={2} color="#ffd18a" />

        <Window mobile={mobile} />
        <CitySkyline />
        <EducationWall />

        <Desk />
        <Monitor onCameraView={onCameraView} />
        <Laptop display={display} motion={motion} onCameraView={onCameraView} />
        <Keyboard />
        <Mouse />
        <CoffeeMug />
        <Plant />
        <Smartphone onCameraView={onCameraView} />
        <OfficeChair />

        <mesh rotation={[-Math.PI/2,0,0]} position={[0, -.03, 0]} receiveShadow>
          <planeGeometry args={[30, 30]} />
          <primitive object={navy} attach="material" />
        </mesh>
      </group>

      {DigitalWorld && <DigitalWorld quality={quality} />}

      <StudioEnvironment />
      <CameraRig display={display} motion={motion} />
    </>
  )
}
