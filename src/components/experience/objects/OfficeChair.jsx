import RoundedBox from './RoundedBox'

export default function OfficeChair() {
  return (
    <group position={[-5.8, .2, 3.4]} rotation={[0, 2.25, 0]}>
      <RoundedBox args={[2.1, 2.15, .55]} radius={.25} smoothness={5} position={[0, 1.85, -.55]} castShadow>
        <meshStandardMaterial color="#10171a" roughness={.42} metalness={.12} />
      </RoundedBox>
      <RoundedBox args={[2.15, .42, 2]} radius={.28} smoothness={5} position={[0, .85, .05]} castShadow>
        <meshStandardMaterial color="#11191b" roughness={.38} />
      </RoundedBox>
      <mesh position={[0, .35, 0]} castShadow>
        <cylinderGeometry args={[.12, .12, .8, 16]} />
        <meshStandardMaterial color="#15191b" metalness={.72} roughness={.24} />
      </mesh>
      <mesh position={[0,-.14,0]}><cylinderGeometry args={[.68,.74,.18,24]} /><meshStandardMaterial color="#283338" metalness={.6} /></mesh>
    </group>
  )
}
