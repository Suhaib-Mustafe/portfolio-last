import { useState } from 'react'
import { RoundedBox, Html } from '@react-three/drei'

export default function Smartphone({ onCameraView }) {
  const [hovered, setHovered] = useState(false)
  return (
    <group position={[3.1, 1.43, 1.35]} rotation={[0, -.35, 0]}
      onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerLeave={() => { setHovered(false); document.body.style.cursor = 'default' }}
      onClick={(e) => { e.stopPropagation(); onCameraView('CONTACT'); window.dispatchEvent(new CustomEvent('studio-camera', { detail: 'CONTACT' })); window.location.hash = 'contact' }}
    >
      <RoundedBox args={[.72, .09, 1.42]} radius={.12} smoothness={5} castShadow>
        <meshStandardMaterial color="#111719" metalness={.78} roughness={.18} />
      </RoundedBox>
      <mesh position={[0, .055, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[.62, 1.28]} />
        <meshStandardMaterial color="#09212b" emissive="#72e1c1" emissiveIntensity={hovered ? .18 : .06} />
      </mesh>
      {hovered && <Html position={[0, .8, 0]} center><span className="scene-tooltip">Get in touch</span></Html>}
    </group>
  )
}
