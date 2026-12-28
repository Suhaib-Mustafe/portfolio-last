import { brushed } from '../textures/finish'
import { useRef } from 'react'
import RoundedBox from './RoundedBox'
import * as THREE from 'three'

export default function DeskLamp({ lampOn, setLampOn }) {
  const bulb = useRef()
  return (
    <group position={[4.76, 1.38, -1.05]} onClick={(e) => { e.stopPropagation(); setLampOn((value) => !value) }}
      onPointerEnter={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer' }}
      onPointerLeave={() => { document.body.style.cursor = 'default' }}
    >
      <RoundedBox args={[1.05, .08, .75]} radius={.25} smoothness={5} position={[0, 0, 0]} castShadow>
        <meshStandardMaterial {...brushed} color="#8a622d" metalness={.82} roughness={.22} />
      </RoundedBox>
      <mesh position={[0,.055,0]} >
        <cylinderGeometry args={[.09,.09,.035,16]} />
        <meshStandardMaterial {...brushed} color="#d3ad62" metalness={.92} roughness={.16} />
      </mesh>
      {[-.065,.065].map((offset)=>(
        <mesh key={offset} position={[-.24 + offset,1.1,0]} rotation={[0,0,.224]} castShadow>
          <cylinderGeometry args={[.045,.045,2.25,16]} />
          <meshStandardMaterial {...brushed} color="#a8793c" metalness={.88} roughness={.18} />
        </mesh>
      ))}
      <group position={[-.48, 2.15, 0]} rotation={[0, 0, -.18]}>
        <mesh castShadow>
          <coneGeometry args={[.58, .72, 32, 1, true]} />
          <meshStandardMaterial {...brushed} color="#bd8c48" metalness={.74} roughness={.2} side={THREE.DoubleSide} />
        </mesh>
        <mesh ref={bulb} position={[0, -.32, 0]}>
          <sphereGeometry args={[.13, 20, 12]} />
          <meshStandardMaterial {...brushed} color="#ffd69a" emissive="#ffb95c" emissiveIntensity={lampOn ? 3 : .12} />
        </mesh>
      </group>
      {lampOn && (
        <spotLight
          position={[-.48,1.82,0]}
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
