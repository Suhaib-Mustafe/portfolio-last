import { useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

export default function DeskLamp({ lampOn, setLampOn }) {
  const bulb = useRef()
  return (
    <group position={[4.15, 1.35, -1.05]} onClick={(e) => { e.stopPropagation(); setLampOn((value) => !value) }}
      onPointerEnter={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer' }}
      onPointerLeave={() => { document.body.style.cursor = 'default' }}
    >
      <RoundedBox args={[1.05, .08, .75]} radius={.25} smoothness={5} position={[0, 0, 0]} castShadow>
        <meshStandardMaterial color="#8a622d" metalness={.82} roughness={.22} />
      </RoundedBox>
      <mesh position={[0,.055,0]} rotation={[Math.PI/2,0,0]}>
        <cylinderGeometry args={[.09,.09,.035,16]} />
        <meshStandardMaterial color="#d3ad62" metalness={.92} roughness={.16} />
      </mesh>
      {[[[-.18,1.15,0],-.28],[[-.1,1.15,0],.55]].map(([_pos,rot],i)=>(
        <mesh key={i} position={[-.18,1.15,0]} rotation={[0,0,rot]} castShadow>
          <cylinderGeometry args={[.055,.055,2.15,16]} />
          <meshStandardMaterial color="#a8793c" metalness={.88} roughness={.18} />
        </mesh>
      ))}
      <group position={[-.48, 2.15, 0]} rotation={[0, 0, -.18]}>
        <mesh castShadow>
          <coneGeometry args={[.58, .72, 32, 1, true]} />
          <meshStandardMaterial color="#bd8c48" metalness={.74} roughness={.2} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={bulb} position={[0, -.32, 0]}>
          <sphereGeometry args={[.13, 20, 12]} />
          <meshStandardMaterial color="#ffd69a" emissive="#ffb95c" emissiveIntensity={lampOn ? 3 : .12} />
        </mesh>
      </group>
      {lampOn && (
        <spotLight
          position={[-.55,2.0,-1.05]}
          angle={.58}
          penumbra={.72}
          intensity={26}
          distance={7}
          decay={2}
          color="#ffcf91"
          castShadow={false}
        />
      )}
    </group>
  )
}
