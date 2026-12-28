import Keycaps from './Keycaps'
import { matte, weave } from '../textures/finish'
import RoundedBox from './RoundedBox'

export default function Keyboard() {
  const keys = []
  const widths = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.45]
  for (let row = 0; row < 5; row++) {
    let x = -1.39
    for (let col = 0; col < (row === 4 ? 9 : 14); col++) {
      const width = row === 4 && col === 3 ? 5.6 : (widths[col] || 1)
      keys.push([x + (width - 1) * .105, -.38 + row * .19, width])
      x += width * .21
    }
  }
  return (
    <group position={[.79, 1.418, 1.16]} rotation={[0, 0, 0]}>
      <RoundedBox args={[3.2, .12, 1.15]} radius={.08} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial {...matte} color="#101518" roughness={.25} metalness={.42} />
      </RoundedBox>
      <Keycaps keys={keys} />
      <RoundedBox args={[3.75, .018, 1.55]} radius={.12} smoothness={4} position={[0, -.069, 0]} receiveShadow>
        <meshPhysicalMaterial {...weave} color="#111315" roughness={.82} metalness={.02} clearcoat={.05} />
      </RoundedBox>
    </group>
  )
}
