import { matte } from '../textures/finish'
import RoundedBox from './RoundedBox'

export default function Mouse() {
  return (
    <group position={[3.19, 1.45, 1.23]} rotation={[0, -.15, 0]}>
      <RoundedBox args={[.72, .22, 1.05]} radius={.32} smoothness={8} castShadow>
        <meshPhysicalMaterial {...matte} color="#151b1d" roughness={.22} metalness={.5} clearcoat={.35} />
      </RoundedBox>
      <mesh position={[0, .14, -.12]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[.055, .055, .09, 16]} />
        <meshStandardMaterial {...matte} color="#72e1c1" emissive="#72e1c1" emissiveIntensity={.45} />
      </mesh>
      <mesh position={[0, .11, -.32]} rotation={[0, 0, 0]}>
        <boxGeometry args={[.012, .015, .36]} />
        <meshStandardMaterial {...matte} color="#29363a" roughness={.3} />
      </mesh>
    </group>
  )
}
