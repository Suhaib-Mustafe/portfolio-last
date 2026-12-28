import { useCallback, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { HINGE, CLOSED, sampleOpening, timeline } from '../../../utils/hinge'
import { phase, screenMorph, scrollToChapter } from '../../../utils/world'
import { identityMaps } from '../textures/identity'
import { brushed } from '../textures/finish'
import RoundedBox from './RoundedBox'
import Keycaps from './Keycaps'

const keys = Array.from({ length: 44 }, (_, i) => [-.82 + (i % 11) * .164, -.41 + Math.floor(i / 11) * .17])
const layer = { transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }

export default function Laptop({ display, motion: motionRef }) {
  const maps = useMemo(() => identityMaps(), [])
  const lid = useRef()
  const keyboard = useRef()
  const power = useRef()
  const mark = useRef()
  const markMesh = useRef()
  const name = useRef()
  const title = useRef()
  const intro = useRef()
  const introMesh = useRef()
  const light = useRef()
  const glint = useRef({ value: 0 })
  const reflect = useCallback((shader) => {
    shader.uniforms.sweep = glint.current
    shader.fragmentShader = 'uniform float sweep;\n' + shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\nfloat band = vMapUv.x + .24 * vMapUv.y - mix(-.3,1.54,sweep);\ntotalEmissiveRadiance += vec3(1.,.89,.63) * exp(-band * band * 66.) * 1.35;',
    )
  }, [])
  const sample = useRef({})

  useFrame(({ camera }, delta) => {
    const gap = timeline.chapter - motionRef.current
    motionRef.current = timeline.reduced || Math.abs(gap) < .0001
      ? timeline.chapter : MathUtils.damp(motionRef.current, timeline.chapter, 28, delta)
    const state = sampleOpening(motionRef.current, sample.current)
    const morph = screenMorph()
    lid.current.rotation.x = state.angle
    keyboard.current.emissiveIntensity = .22 * state.keys
    light.current.intensity = 1.05 * state.power
    power.current.opacity = state.power
    mark.current.opacity = state.logo
    name.current.opacity = state.name * (1 - phase(morph,0,.48))
    title.current.opacity = state.title * (1 - phase(morph,0,.48))
    intro.current.opacity = state.power * phase(morph,.55,1)
    const scale = Math.min(1,camera.aspect / 1.35)
    introMesh.current.scale.setScalar(scale)
    markMesh.current.scale.setScalar(1 - morph * (1 - Math.min(1, camera.aspect * 1.2)))
    glint.current.value = state.glint
  }, -2)

  return (
    <group name="LaptopRoot" position={[-2.72, 1.335, .39]} rotation={[0, .055, 0]}>
      <group name="BaseAssembly">
        <RoundedBox name="BottomChassis" args={[3.05, .09, 2.05]} radius={.08} smoothness={5} position={[0, .05, .15]} castShadow>
          <meshStandardMaterial {...brushed} color="#606a70" roughness={.22} metalness={.72} />
        </RoundedBox>
        <RoundedBox args={[2.12, .018, .78]} radius={.09} smoothness={4} position={[0, .104, -.15]} castShadow>
          <meshStandardMaterial {...brushed} color="#111719" roughness={.28} metalness={.66} />
        </RoundedBox>
        <Keycaps laptop keys={keys} lightRef={keyboard} />
        {[[-.82, .9], [-.82, 1.02], [.82, .9], [.82, 1.02]].map(([x, y], i) => (
          <mesh key={i} position={[x, .105, y]}>
            <sphereGeometry args={[.025, 10, 8]} />
            <meshStandardMaterial {...brushed} color="#4b585b" roughness={.22} metalness={.8} />
          </mesh>
        ))}
        <RoundedBox name="Trackpad" args={[.72, .012, .48]} radius={.08} smoothness={4} position={[0, .101, .74]}>
          <meshPhysicalMaterial {...brushed} color="#2a3335" roughness={.32} metalness={.3} clearcoat={.2} />
        </RoundedBox>
        <mesh position={[-1.08, .10, -.7]} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[.32, .035, .012]} />
          <meshStandardMaterial {...brushed} color="#050708" roughness={.18} metalness={.65} />
        </mesh>
        <mesh position={[1.08, .10, -.7]} rotation={[Math.PI / 2, 0, 0]}>
          <boxGeometry args={[.22, .035, .012]} />
          <meshStandardMaterial {...brushed} color="#050708" roughness={.18} metalness={.65} />
        </mesh>
        {[-.9, .9].map((x) => (
          <mesh key={x} position={[x, HINGE[1], HINGE[2]]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[.106, .106, .18, 16]} />
            <meshStandardMaterial {...brushed} color="#758083" metalness={.82} roughness={.18} />
          </mesh>
        ))}
        <pointLight ref={light} position={[0, .84, -.14]} color="#72E1C1" intensity={0} distance={2.9} />
      </group>
      <group name="HingePivot" ref={lid} position={HINGE} rotation={[CLOSED, 0, 0]}>
        <group
          name="DisplayAssembly"
          onClick={(e) => {
            e.stopPropagation()
            if (e.delta < 5 && timeline.chapter > .6) scrollToChapter('about')
          }}
        >
          <RoundedBox name="DisplayHousing" args={[3.02, 1.98, .09]} radius={.042} position={[0, .99, 0]} castShadow>
            <meshStandardMaterial {...brushed} color="#768892" roughness={.29} metalness={.66} />
          </RoundedBox>
          <RoundedBox name="ScreenBezel" args={[2.96, 1.91, .008]} position={[0, .99, .046]} radius={.003}>
            <meshStandardMaterial color="#070c10" roughness={.38} />
          </RoundedBox>
          <mesh name="Webcam" position={[0, 1.857, .051]}>
            <circleGeometry args={[.019, 16]} />
            <meshStandardMaterial color="#283948" metalness={.6} />
          </mesh>
          <group name="DisplaySurface" position={[0, .99, .052]} ref={display}>
            <mesh>
              <planeGeometry args={[2.78, 1.616]} />
              <meshStandardMaterial color="#020509" metalness={.12} roughness={.48} envMapIntensity={.09} />
            </mesh>
            <mesh position={[0, 0, .001]} renderOrder={2}>
              <planeGeometry args={[2.78, 1.616]} />
              <meshBasicMaterial ref={power} {...layer} map={maps.background} />
            </mesh>
            <mesh ref={markMesh} position={[0, .32, .002]} renderOrder={3}>
              <planeGeometry args={[.43, .328]} />
              <meshBasicMaterial ref={mark} {...layer} map={maps.mark} />
            </mesh>
            <mesh position={[0, -.045, .002]} renderOrder={3}>
              <planeGeometry args={[2.58, .287]} />
              <meshBasicMaterial ref={name} {...layer} map={maps.name} />
            </mesh>
            <mesh position={[0, -.265, .002]} renderOrder={3}>
              <planeGeometry args={[2.58, .287]} />
              <meshBasicMaterial ref={title} {...layer} map={maps.title} />
            </mesh>
            <mesh ref={introMesh} position={[0, -.06, .002]} renderOrder={3}>
              <planeGeometry args={[2.58, .287]} />
              <meshBasicMaterial ref={intro} {...layer} map={maps.intro} />
            </mesh>
          </group>
          <mesh name="ExteriorSMLogo" position={[0, .99, -.047]} rotation={[Math.PI, 0, 0]}>
            <planeGeometry args={[.68, .519]} />
            <meshStandardMaterial
              onBeforeCompile={reflect}
              map={maps.mark}
              alphaTest={.45}
              metalness={.68}
              roughness={.23}
              emissiveMap={maps.mark}
              emissive="#fff1db"
              emissiveIntensity={.65}
            />
          </mesh>
        </group>
      </group>
    </group>
  )
}

