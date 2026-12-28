import RoundedBox from './RoundedBox'

export default function Window({ mobile }) {
  return (
    <group position={[0, 4.35, -5]}>
      {[-14,-10,-6,-2,2,6,10,14].map((x) => (
        <RoundedBox key={x} args={[.075, 7.45, .12]} radius={.018} position={[x, 0, .06]} castShadow>
          <meshStandardMaterial color="#11191d" metalness={.72} roughness={.26} />
        </RoundedBox>
      ))}
      {[-3.72, 3.72].map((y) => (
        <RoundedBox key={y} args={[28.25, .075, .12]} radius={.018} position={[0, y, .06]} castShadow>
          <meshStandardMaterial color="#11191d" metalness={.72} roughness={.26} />
        </RoundedBox>
      ))}
      <mesh position={[0, 0, -.18]} renderOrder={1}>
        <planeGeometry args={[28, 7.38]} />
        <meshPhysicalMaterial
          color="#7bb7c4"
          transparent
          opacity={mobile ? .16 : .08}
          roughness={.08}
          metalness={.08}
          reflectivity={.38}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
