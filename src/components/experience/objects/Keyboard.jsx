import { RoundedBox } from '@react-three/drei'

export default function Keyboard() {
  const keys = []
  const widths = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.45]
  for (let row = 0; row < 5; row++) {
    let x = -1.33
    for (let col = 0; col < (row === 4 ? 8 : 14); col++) {
      const width = row === 4 && col === 3 ? 3.1 : (widths[col] || 1)
      keys.push([x, -.38 + row * .19, width])
      x += width * .19 + .035
    }
  }
  return (
    <group position={[.15, 1.425, 1.28]} rotation={[-.035, 0, 0]}>
      <RoundedBox args={[3.2, .12, 1.15]} radius={.08} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color="#101518" roughness={.25} metalness={.42} />
      </RoundedBox>
      {keys.map(([x, z, width], i) => (
        <RoundedBox key={i} args={[.145 * width, .055, .145]} radius={.025} smoothness={2} position={[x, .08, z]} castShadow>
          <meshStandardMaterial color={i % 11 === 0 ? '#17464a' : '#20282b'} roughness={.32} metalness={.18} emissive={i % 11 === 0 ? '#72e1c1' : '#000000'} emissiveIntensity={i % 11 === 0 ? .24 : 0} />
        </RoundedBox>
      ))}
      <RoundedBox args={[3.5, .018, 1.38]} radius={.12} smoothness={4} position={[0, -.085, 0]} receiveShadow>
        <meshPhysicalMaterial color="#090d0f" roughness={.52} metalness={.05} clearcoat={.12} />
      </RoundedBox>
    </group>
  )
}
