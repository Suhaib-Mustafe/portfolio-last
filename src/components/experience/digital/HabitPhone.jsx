import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import RoundedBox from '../objects/RoundedBox'
import { brushed } from '../textures/finish'
import { createHabitScreen } from './textures'
import { ui } from '../../../utils/uiState'

export default function HabitPhone() {
  const root = useRef()
  const light = useRef()
  const glass = useRef()
  const screen = useMemo(() => createHabitScreen(ui.habit), [])
  const version = useRef(ui.habitVersion)

  useFrame((state) => {
    if (version.current !== ui.habitVersion) {
      version.current = ui.habitVersion
      screen.update(ui.habit)
    }
    const t = state.clock.elapsedTime
    if (root.current) {
      root.current.position.y = Math.sin(t * 1.25) * 0.06
      root.current.rotation.y = -0.24 + Math.sin(t * 0.55) * 0.05 + ui.pointerX * 0.08
      root.current.rotation.x = 0.035 + Math.sin(t * 0.7) * 0.02 - ui.pointerY * 0.05
      root.current.rotation.z = -0.018
    }
    if (light.current) {
      light.current.intensity = 12 + Math.sin(t * 1.7) * 1.6
    }
    if (glass.current) {
      glass.current.opacity = 0.07 + Math.sin(t * 1.1) * 0.025
    }
  })

  return (
    <group ref={root} name="HabitPhone">
      <RoundedBox args={[1.42, 2.92, 0.16]} radius={0.19} smoothness={6} castShadow>
        <meshStandardMaterial {...brushed} color="#7f939c" roughness={0.2} metalness={0.86} envMapIntensity={1.1} />
      </RoundedBox>
      <RoundedBox args={[1.345, 2.845, 0.03]} radius={0.155} smoothness={5} position={[0, 0, 0.076]}>
        <meshStandardMaterial color="#050a0e" roughness={0.32} metalness={0.35} />
      </RoundedBox>

      <mesh position={[0, 0, 0.094]} renderOrder={2}>
        <planeGeometry args={[1.24, 2.72]} />
        <meshBasicMaterial map={screen.texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.097]}>
        <planeGeometry args={[1.24, 2.72]} />
        <meshPhysicalMaterial
          ref={glass}
          color="#bfeee6"
          transparent
          opacity={0.08}
          roughness={0.06}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.08}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[-0.32, 0.98, 0.1]} rotation={[0, 0, -0.62]}>
        <planeGeometry args={[0.5, 1.5]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.035} depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Physical side buttons and speaker detail */}
      <mesh position={[0.722, 0.62, 0]}>
        <boxGeometry args={[0.032, 0.42, 0.09]} />
        <meshStandardMaterial {...brushed} color="#8ea2ab" roughness={0.24} metalness={0.88} />
      </mesh>
      <mesh position={[0.722, 0.05, 0]}>
        <boxGeometry args={[0.032, 0.24, 0.09]} />
        <meshStandardMaterial {...brushed} color="#8ea2ab" roughness={0.24} metalness={0.88} />
      </mesh>
      <mesh position={[-0.722, 0.42, 0]}>
        <boxGeometry args={[0.032, 0.16, 0.09]} />
        <meshStandardMaterial {...brushed} color="#8ea2ab" roughness={0.24} metalness={0.88} />
      </mesh>
      <mesh position={[0, 1.27, 0.093]}>
        <boxGeometry args={[0.26, 0.022, 0.006]} />
        <meshBasicMaterial color="#0c161c" />
      </mesh>

      <pointLight ref={light} position={[1.15, 0.55, 1.5]} color="#72e1c1" intensity={12} distance={5.5} decay={2} />
      <pointLight position={[-1.3, -0.6, 1.1]} color="#ffcd75" intensity={4.5} distance={4.5} decay={2} />
    </group>
  )
}
