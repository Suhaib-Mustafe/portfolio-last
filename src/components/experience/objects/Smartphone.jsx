import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { Html } from '@react-three/drei'
import RoundedBox from './RoundedBox'
import { createContactScreen } from '../digital/textures'
import { contactStrength, localOf, scrollToChapter, world } from '../../../utils/world'

export default function Smartphone() {
  const [hovered, setHovered] = useState(false)
  const screen = useMemo(() => createContactScreen(), [])
  const screenMat = useRef()
  const edgeMat = useRef()
  const glow = useRef()
  const value = useRef(0)
  useFrame((_, delta) => {
    const contact = contactStrength()
    const contactChapter = world.active === 'contact' ? localOf('contact') : 0
    const lit = Math.max(contact, contactChapter > 0.04 ? 0.25 : 0)
    const target = MathUtils.clamp(lit + (hovered ? 0.25 : 0), 0, 1)
    value.current = world.reduced ? target : MathUtils.damp(value.current, target, 6, delta)
    const v = value.current
    if (screenMat.current) screenMat.current.emissiveIntensity = 0.06 + v * 1.9
    if (edgeMat.current) edgeMat.current.emissiveIntensity = 0.18 + v * 1.4
    if (glow.current) glow.current.intensity = v * 7.5
  })

  const openContact = () => {
    scrollToChapter('contact')
  }

  return (
    <group
      name="DeskPhone"
      position={[4.43, 1.385, 1.1]}
      rotation={[0, -.35, 0]}
      onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerLeave={() => { setHovered(false); document.body.style.cursor = 'default' }}
      onClick={(e) => { e.stopPropagation(); openContact() }}
    >
      <RoundedBox args={[.72, .09, 1.42]} radius={.12} smoothness={5} castShadow>
        <meshStandardMaterial color="#111719" metalness={.78} roughness={.18} />
      </RoundedBox>
      <mesh position={[0, .047, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[.62, 1.28]} />
        <meshStandardMaterial
          ref={screenMat}
          map={screen}
          emissiveMap={screen}
          emissive="#ffffff"
          emissiveIntensity={0.06}
          color="#16323d"
          roughness={.35}
          metalness={.2}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, .055, .5]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[.05, .01, 8, 16]} />
        <meshStandardMaterial color="#050809" metalness={.8} roughness={.18} />
      </mesh>
      <mesh position={[.24, .06, -.48]}>
        <sphereGeometry args={[.018, 10, 8]} />
        <meshStandardMaterial ref={edgeMat} color="#72e1c1" emissive="#72e1c1" emissiveIntensity={.35} />
      </mesh>
      <pointLight ref={glow} position={[0, .55, 0]} color="#72e1c1" intensity={0} distance={3.4} decay={2} />
      {hovered && world.active !== 'contact' && (
        <Html position={[0, .8, 0]} center><span className="scene-tooltip">Get in touch</span></Html>
      )}
    </group>
  )
}
