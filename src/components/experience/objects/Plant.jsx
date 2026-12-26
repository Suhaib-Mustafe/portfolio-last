import { RoundedBox } from '@react-three/drei'

export default function Plant() {
  const leaves = [
    [-.38, 1.1, 0, -.7], [.38, 1.28, .1, .7], [0, 1.55, -.12, .1],
    [-.2, 1.75, .12, -.35], [.25, 1.88, 0, .42],
  ]
  return (
    <group position={[-4.15, 1.68, -.95]}>
      <mesh castShadow>
        <cylinderGeometry args={[.48,.38,.68,24]} />
        <meshStandardMaterial color="#c9c0a9" roughness={.42} />
      </mesh>
      <mesh position={[0,.34,0]} rotation={[Math.PI/2,0,0]} castShadow>
        <circleGeometry args={[.38,24]} />
        <meshStandardMaterial color="#21150d" roughness={.82} />
      </mesh>
      {[-.38,.38,0,-.2,.25].map((x,i)=>(
        <mesh key={i} position={[x,.75+(i%3)*.18, i%2?.08:-.08]} castShadow>
          <cylinderGeometry args={[.018,.025,.95-(i*.08),8]} />
          <meshStandardMaterial color="#3d5538" roughness={.72} />
        </mesh>
      ))}
      <RoundedBox args={[.95, .08, .95]} radius={.12} smoothness={4} position={[0,-.34,0]} castShadow>
        <meshStandardMaterial color="#aaa58f" roughness={.52} />
      </RoundedBox>
      {leaves.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[.2, r, r]} castShadow>
          <sphereGeometry args={[.25, 12, 8]} />
          <meshStandardMaterial color={i % 2 ? '#315c43' : '#3d7051'} roughness={.48} />
        </mesh>
      ))}
    </group>
  )
}
