import { identityMaps } from '../textures/identity'
import { glaze } from '../textures/finish'
import { useState } from 'react'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

export default function CoffeeMug() {
  const [hovered, setHovered] = useState(false)
  return (
    <group position={[3.68, 1.71, -.13]} onClick={(e) => { e.stopPropagation(); setHovered((value) => !value) }}
      onPointerEnter={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer' }}
      onPointerLeave={() => { document.body.style.cursor = 'default' }}
    >
      <mesh castShadow>
        <cylinderGeometry args={[.42, .34, .72, 32, 1, true]} />
        <meshPhysicalMaterial {...glaze} color="#101416" roughness={.18} metalness={.12} clearcoat={.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0,-.36,0]} castShadow>
        <cylinderGeometry args={[.34,.34,.02,32]} />
        <meshPhysicalMaterial {...glaze} color="#111617" roughness={.18} metalness={.12} clearcoat={.55} />
      </mesh>
      <mesh position={[0, .35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[.34, .07, 12, 32]} />
        <meshStandardMaterial {...glaze} color="#252b2d" roughness={.16} metalness={.25} />
      </mesh>
      <mesh position={[0, .29, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[.4, 32]} />
        <meshStandardMaterial {...glaze} color="#4a2514" roughness={.45} />
      </mesh>
      <mesh position={[.35, -.02, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <torusGeometry args={[.28, .07, 10, 24, Math.PI]} />
        <meshPhysicalMaterial {...glaze} color="#101416" roughness={.18} clearcoat={.55} />
      </mesh>
      <mesh position={[0,-.02,0]} rotation={[0,-.74,0]}>
        <cylinderGeometry args={[.398,.372,.228,24,1,true,0,.88]} />
        <meshBasicMaterial map={identityMaps().mark} alphaTest={.4} toneMapped={false} />
      </mesh>
      {hovered && <Html position={[0, 1, 0]} center><span className="scene-tooltip">Take a break</span></Html>}
    </group>
  )
}
