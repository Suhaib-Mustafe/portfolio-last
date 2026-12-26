import { useMemo, useState } from 'react'
import { RoundedBox, Html } from '@react-three/drei'
import { createMonitorTexture } from '../textures/monitorTexture'

export default function Monitor({ onCameraView }) {
  const texture = useMemo(() => createMonitorTexture(), [])
  const [hovered, setHovered] = useState(false)
  const activate = () => { onCameraView('PROJECTS'); window.dispatchEvent(new CustomEvent('studio-camera', { detail: 'PROJECTS' })) }
  return (
    <group position={[1.15, 3.55, -.45]} rotation={[0, -.03, 0]}>
      <RoundedBox args={[5.35, 2.55, .18]} radius={.12} smoothness={8} castShadow
        onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
        onPointerLeave={() => { setHovered(false); document.body.style.cursor = 'default' }}
        onClick={(e) => { e.stopPropagation(); activate() }}
      >
        <meshStandardMaterial color="#080b0d" roughness={.16} metalness={.72} />
      </RoundedBox>
      {[-2.48, 2.48].map((x) => (
        <mesh key={x} position={[x, 0, .095]} rotation={[0, x > 0 ? -.16 : .16, 0]}>
          <planeGeometry args={[.18, 2.25]} />
          <meshStandardMaterial map={texture} emissive="#72e1c1" emissiveMap={texture} emissiveIntensity={hovered ? .9 : .42} />
        </mesh>
      ))}
      <mesh position={[0, 0, .095]} rotation={[0, 0, 0]}>
        <planeGeometry args={[4.78, 2.25]} />
        <meshStandardMaterial map={texture} emissive="#72e1c1" emissiveMap={texture} emissiveIntensity={hovered ? 1.05 : .48} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.07, .2]}>
        <boxGeometry args={[.9, .025, .025]} />
        <meshStandardMaterial color="#72e1c1" emissive="#72e1c1" emissiveIntensity={1.2} />
      </mesh>
      {hovered && <Html position={[0, 1.55, .2]} center><span className="scene-tooltip">Explore Projects</span></Html>}
      <mesh position={[0, -1.55, .05]} castShadow>
        <boxGeometry args={[.18, 1.15, .18]} />
        <meshStandardMaterial color="#15191b" metalness={.8} roughness={.22} />
      </mesh>
      <RoundedBox args={[1.7, .09, .8]} radius={.04} smoothness={4} position={[0, -2.08, .18]} castShadow>
        <meshStandardMaterial color="#171b1d" metalness={.75} roughness={.22} />
      </RoundedBox>
    </group>
  )
}
