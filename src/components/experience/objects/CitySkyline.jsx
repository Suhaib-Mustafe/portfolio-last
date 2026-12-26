import { useMemo } from 'react'

export default function CitySkyline() {
  const { buildings, lights } = useMemo(() => {
    let seed = 731
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    const result = []
    const points = []
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 22; col++) {
        const x = -10.4 + col * .96 + (row % 2) * .42
        const z = -8.8 - row * .62
        const distanceFade = 1 - row / 11
        const height = (.28 + random() * .9) * (.7 + distanceFade * .45)
        result.push({ x, y: height / 2, z, height, width: .48 + random() * .38, depth: .42 + random() * .34 })
        for (let floor = 0; floor < Math.floor(height / .22); floor++) {
          if (random() > .46) {
            points.push(x + (random() - .5) * .28, .18 + floor * .22, z + (random() - .5) * .24)
          }
        }
      }
    }
    const hillPositions = [-9, -6, -3, 0, 3, 6, 9]
    return { buildings: result, lights: { positions: points, hillPositions } }
  }, [])

  return (
    <group>
      {lights.hillPositions.map((x, i) => (
        <mesh key={x} position={[x, -.2 + (i % 2) * .12, -14 - (i % 3) * .8]} scale={[2.8, .75 + (i % 3) * .18, 1.25]} receiveShadow>
          <sphereGeometry args={[2.1, 24, 12]} />
          <meshStandardMaterial color={i % 2 ? '#09141a' : '#0b1b22'} roughness={1} />
        </mesh>
      ))}
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.y, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.width, b.height, b.depth]} />
            <meshStandardMaterial color={i % 5 === 0 ? '#14262d' : '#0d2028'} roughness={.74} />
          </mesh>
          {i % 4 === 0 && (
            <mesh position={[0, b.height / 2 + .035, 0]}>
              <boxGeometry args={[b.width * .72, .07, b.depth * .72]} />
              <meshStandardMaterial color="#152a31" roughness={.65} />
            </mesh>
          )}
        </group>
      ))}
      <points position={[0, 0, -8]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(lights.positions), 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffd27e" size={.035} sizeAttenuation depthWrite={false} />
      </points>
      <group position={[-5.8, 0, -9.25]}>
        <mesh position={[0, 1.08, 0]} castShadow>
          <cylinderGeometry args={[.07, .11, 2.16, 16]} />
          <meshStandardMaterial color="#0a171d" roughness={.58} />
        </mesh>
        <mesh position={[0, 2.32, 0]}>
          <coneGeometry args={[.12, .65, 16]} />
          <meshStandardMaterial color="#0b171d" roughness={.58} />
        </mesh>
        <mesh position={[0, 1.92, .12]} rotation={[0, 0, -.1]}>
          <cylinderGeometry args={[.035, .035, .62, 10]} />
          <meshStandardMaterial color="#d9a85a" emissive="#d9a85a" emissiveIntensity={1.4} />
        </mesh>
      </group>
      <mesh position={[0, -.12, -11]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[22, 7]} />
        <meshStandardMaterial color="#07131a" roughness={1} />
      </mesh>
    </group>
  )
}
