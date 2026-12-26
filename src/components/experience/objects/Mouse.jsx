import { RoundedBox } from '@react-three/drei'

export default function Mouse() {
  return (
    <group position={[2.45, 1.45, 1.25]} rotation={[0, -.15, 0]}>
      <RoundedBox args={[.72, .22, 1.05]} radius={.32} smoothness={8} castShadow>
        <meshPhysicalMaterial color="#151b1d" roughness={.22} metalness={.5} clearcoat={.35} />
      </RoundedBox>
      <mesh position={[0, .14, -.12]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[.055, .055, .09, 16]} />
        <meshStandardMaterial color="#72e1c1" emissive="#72e1c1" emissiveIntensity={.45} />
      </mesh>
      <mesh position={[0, .115, -.38]} rotation={[0, 0, 0]}>
        <boxGeometry args={[.012, .015, .44]} />
        <meshStandardMaterial color="#29363a" roughness={.3} />
      </mesh>
    </group>
  )
}
