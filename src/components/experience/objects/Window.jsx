import { RoundedBox } from '@react-three/drei'

export default function Window({ mobile }) {
  return (
    <group position={[0, 4.35, -5]}>
      {[-4.08, -2.04, 0, 2.04, 4.08].map((x) => (
        <RoundedBox key={x} args={[.075, 3.45, .12]} radius={.018} position={[x, 0, .06]} castShadow>
          <meshStandardMaterial color="#11191d" metalness={.72} roughness={.26} />
        </RoundedBox>
      ))}
      {[-1.72, 1.72].map((y) => (
        <RoundedBox key={y} args={[8.25, .075, .12]} radius={.018} position={[0, y, .06]} castShadow>
          <meshStandardMaterial color="#11191d" metalness={.72} roughness={.26} />
        </RoundedBox>
      ))}
      <mesh position={[0, 0, -.18]} renderOrder={1}>
        <planeGeometry args={[8.16, 3.38]} />
        <meshPhysicalMaterial
          color="#7bb7c4"
          transparent
          opacity={mobile ? .16 : .08}
          roughness={.08}
          metalness={.08}
          transmission={.28}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
