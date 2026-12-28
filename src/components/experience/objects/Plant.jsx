import { leaf } from '../textures/finish'
import RoundedBox from './RoundedBox'

export default function Plant() {
  const leaves = [
    [-.38, 1.1, 0, -.7], [.38, 1.28, .1, .7], [0, 1.55, -.12, .1],
    [-.2, 1.75, .12, -.35], [.25, 1.88, 0, .42],
  ]
  return (
    <group position={[-3.94, 1.568, -1.265]} scale={.6}>
      <mesh castShadow>
        <cylinderGeometry args={[.48,.38,.68,24,1,true]} />
        <meshStandardMaterial {...leaf} color="#c9c0a9" roughness={.42} />
      </mesh>
      <mesh position={[0,.345,0]} rotation={[-Math.PI/2,0,0]} castShadow>
        <circleGeometry args={[.48,24]} />
        <meshStandardMaterial {...leaf} color="#21150d" roughness={.82} />
      </mesh>
      {leaves.map(([x,y,z],i)=>(
        <mesh key={i} position={[x,(y+.34)/2,z]} castShadow>
          <cylinderGeometry args={[.018,.025,y-.34,8]} />
          <meshStandardMaterial {...leaf} color="#3d5538" roughness={.72} />
        </mesh>
      ))}
      <RoundedBox args={[.95, .08, .95]} radius={.12} smoothness={4} position={[0,-.34,0]} castShadow>
        <meshStandardMaterial {...leaf} color="#aaa58f" roughness={.52} />
      </RoundedBox>
      {leaves.map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} scale={[.75,1.8,.24]} rotation={[.2, r, -r]} castShadow>
          <sphereGeometry args={[.25, 12, 8]} />
          <meshStandardMaterial {...leaf} color={i % 2 ? '#315c43' : '#3d7051'} roughness={.48} />
        </mesh>
      ))}
    </group>
  )
}
