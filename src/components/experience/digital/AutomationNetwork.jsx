import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { textPlateTexture } from './textures'
import { ui, WORKFLOW_TIMING } from '../../../utils/uiState'
import { phase } from '../../../utils/world'

const YS = [0.86, 0, -0.86]
const NODE_X = 1.62

export default function AutomationNetwork() {
  const root = useRef()
  const centerRef = useRef()
  const coreMat = useRef()
  const wireMat = useRef()
  const ringMatA = useRef()
  const ringMatB = useRef()
  const centerLight = useRef()
  const inGroups = useRef([])
  const outGroups = useRef([])
  const inRings = useRef([])
  const outRings = useRef([])
  const inLeds = useRef([])
  const outLeds = useRef([])
  const inTubes = useRef([])
  const outTubes = useRef([])
  const packets = useRef([])

  const colors = useMemo(() => ({
    teal: new THREE.Color('#72e1c1'),
    gold: new THREE.Color('#ffcd75'),
    dim: new THREE.Color('#1d4a57'),
    mixed: new THREE.Color(),
  }), [])

  const curves = useMemo(() => {
    const list = []
    YS.forEach((y) => {
      list.push({
        dir: 'in',
        curve: new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(-1.36, y * 0.82, 0.16),
          new THREE.Vector3(-0.86, y * 0.58, 0.52),
          new THREE.Vector3(-0.42, y * 0.2, 0.06),
        ),
      })
    })
    YS.forEach((y) => {
      list.push({
        dir: 'out',
        curve: new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(0.42, y * 0.2, 0.06),
          new THREE.Vector3(0.86, y * 0.58, 0.52),
          new THREE.Vector3(1.36, y * 0.82, 0.16),
        ),
      })
    })
    return list
  }, [])

  const tubes = useMemo(() => curves.map((entry) => new THREE.TubeGeometry(entry.curve, 26, 0.016, 6, false)), [curves])
  const labels = useMemo(() => ({
    input: textPlateTexture('INPUT', { color: '#9fd8cf', size: 50, weight: 600, spacing: 5, width: 380, height: 96 }),
    core: textPlateTexture('AI CORE', { color: '#9fd8cf', size: 50, weight: 600, spacing: 5, width: 420, height: 96 }),
    output: textPlateTexture('OUTPUT', { color: '#9fd8cf', size: 50, weight: 600, spacing: 5, width: 380, height: 96 }),
    note: textPlateTexture('ILLUSTRATIVE DEMO', { color: '#ffcd75', size: 42, weight: 600, spacing: 5, width: 560, height: 96 }),
  }), [])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const running = ui.workflow.active
    const done = ui.workflow.done && !running
    const elapsed = running ? Math.max(0, performance.now() - ui.workflow.start) : done ? WORKFLOW_TIMING.complete : -1

    if (root.current) {
      root.current.position.y = Math.sin(t * 0.85) * 0.04
      root.current.rotation.y = Math.sin(t * 0.35) * 0.05 + ui.pointerX * 0.06
    }

    const inGlow = elapsed < 0 ? 0.16 : done ? 0.85 : 0.35 + 0.65 * (1 - phase(elapsed, 1300, 2200))
    const outGlow = elapsed < 0 ? 0.14 : done ? 1 : phase(elapsed, 3250, 3650)
    const centerGold = elapsed < 0 ? 0 : done ? 0.34 : phase(elapsed, 1300, 1650) * (1 - phase(elapsed, 2350, 2650))
    const centerHot = elapsed < 0 ? 0 : done ? 0.38 : phase(elapsed, 0, 550) * (1 - phase(elapsed, 4300, 4700))
    const pulse = 0.78 + 0.22 * Math.sin(t * 5)

    if (centerRef.current) {
      centerRef.current.rotation.y += delta * (0.18 + centerHot * 0.55)
      centerRef.current.rotation.x += delta * 0.08
    }
    if (coreMat.current) {
      colors.mixed.copy(colors.teal).lerp(colors.gold, centerGold)
      coreMat.current.emissive.copy(colors.mixed)
      coreMat.current.color.copy(colors.mixed).multiplyScalar(0.32)
      coreMat.current.emissiveIntensity = 0.55 + centerHot * (1.5 + 0.9 * pulse) + centerGold * 1.1
    }
    if (wireMat.current) {
      colors.mixed.copy(colors.teal).lerp(colors.gold, centerGold)
      wireMat.current.color.copy(colors.mixed)
      wireMat.current.opacity = 0.34 + centerHot * 0.46
    }
    if (ringMatA.current) {
      colors.mixed.copy(colors.teal).lerp(colors.gold, Math.max(centerGold, done ? 0.4 : 0))
      ringMatA.current.color.copy(colors.mixed)
      ringMatA.current.opacity = 0.45 + centerHot * 0.4
    }
    if (ringMatB.current) {
      colors.mixed.copy(colors.teal).lerp(colors.gold, Math.max(centerGold, done ? 0.4 : 0))
      ringMatB.current.color.copy(colors.mixed)
      ringMatB.current.opacity = 0.3 + centerHot * 0.3
    }
    if (centerLight.current) {
      colors.mixed.copy(colors.teal).lerp(colors.gold, centerGold)
      centerLight.current.color.copy(colors.mixed)
      centerLight.current.intensity = 3.5 + centerHot * (9 + 3 * pulse)
    }

    for (let side = 0; side < 2; side++) {
      const groups = side === 0 ? inGroups.current : outGroups.current
      const rings = side === 0 ? inRings.current : outRings.current
      const leds = side === 0 ? inLeds.current : outLeds.current
      const glow = side === 0 ? inGlow : outGlow
      for (let i = 0; i < 3; i++) {
        const group = groups[i]
        const ring = rings[i]
        const led = leds[i]
        const baseY = YS[i]
        if (group) {
          group.position.y = baseY + Math.sin(t * 0.95 + i * 1.3 + side) * 0.035
          const s = 1 + glow * 0.05 * Math.sin(t * 4 + i + side)
          group.scale.setScalar(s)
          group.rotation.y = Math.sin(t * 0.5 + i) * 0.25
        }
        if (ring) {
          colors.mixed.copy(colors.teal).lerp(colors.gold, side === 1 ? 0.25 + outGlow * 0.75 : 0)
          ring.color.copy(colors.mixed)
          ring.opacity = (side === 0 ? 0.28 + glow * 0.55 : 0.24 + glow * 0.68)
        }
        if (led) {
          colors.mixed.copy(side === 0 ? colors.teal : colors.gold)
          led.color.copy(colors.mixed)
          led.emissive.copy(colors.mixed)
          led.emissiveIntensity = 0.4 + glow * 2.6 + glow * 0.35 * Math.sin(t * 7 + i)
        }
      }
    }

    for (let i = 0; i < 3; i++) {
      if (inTubes.current[i]) inTubes.current[i].opacity = 0.16 + inGlow * 0.3
      if (outTubes.current[i]) {
        outTubes.current[i].opacity = 0.14 + outGlow * 0.4
        outTubes.current[i].color.copy(colors.teal).lerp(colors.gold, outGlow * 0.65)
      }
    }

    // Data packets moving along the curved paths.
    for (let i = 0; i < curves.length; i++) {
      const packet = packets.current[i]
      if (!packet) continue
      const incoming = curves[i].dir === 'in'
      let u = -1
      if (running) {
        if (incoming) {
          if (elapsed < 2000) u = phase(elapsed - i * 110, 0, 1150)
        } else if (elapsed > 2420 && elapsed < 3900) {
          u = phase(elapsed - 2500 - (i - 3) * 130, 0, 900)
        }
      }
      const visible = u > 0.001 && u < 0.999
      packet.visible = visible
      if (visible) {
        curves[i].curve.getPoint(u, packet.position)
        const s = 0.7 + Math.sin(Math.PI * u) * 0.55
        packet.scale.setScalar(s)
      }
    }
  })

  return (
    <group ref={root} name="AutomationNetwork">
      {/* Central processing node */}
      <group ref={centerRef} name="ProcessingCore">
        <mesh>
          <icosahedronGeometry args={[0.46, 1]} />
          <meshBasicMaterial ref={wireMat} color="#72e1c1" wireframe transparent opacity={0.5} toneMapped={false} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.3, 2]} />
          <meshStandardMaterial ref={coreMat} color="#0c2b36" emissive="#72e1c1" emissiveIntensity={0.7} roughness={0.25} metalness={0.55} />
        </mesh>
        <mesh rotation={[Math.PI / 2.3, 0.3, 0]}>
          <torusGeometry args={[0.64, 0.016, 8, 64]} />
          <meshBasicMaterial ref={ringMatA} color="#72e1c1" transparent opacity={0.5} toneMapped={false} />
        </mesh>
        <mesh rotation={[0.6, 1.1, 0.5]}>
          <torusGeometry args={[0.78, 0.012, 8, 64]} />
          <meshBasicMaterial ref={ringMatB} color="#72e1c1" transparent opacity={0.35} toneMapped={false} />
        </mesh>
        <pointLight ref={centerLight} color="#72e1c1" intensity={3.5} distance={5} decay={2} />
      </group>

      {/* Input nodes */}
      {YS.map((y, i) => (
        <group key={`in-${y}`} ref={(node) => { inGroups.current[i] = node }} position={[-NODE_X, y, 0.2]}>
          <mesh>
            <octahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial color="#0c2c38" emissive="#12525e" emissiveIntensity={0.6} metalness={0.55} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <torusGeometry args={[0.32, 0.02, 8, 40]} />
            <meshBasicMaterial ref={(node) => { inRings.current[i] = node }} color="#72e1c1" transparent opacity={0.4} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.46, 0.05]}>
            <sphereGeometry args={[0.055, 12, 10]} />
            <meshStandardMaterial ref={(node) => { inLeds.current[i] = node }} color="#72e1c1" emissive="#72e1c1" emissiveIntensity={0.5} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Output nodes */}
      {YS.map((y, i) => (
        <group key={`out-${y}`} ref={(node) => { outGroups.current[i] = node }} position={[NODE_X, y, 0.2]}>
          <mesh>
            <dodecahedronGeometry args={[0.2, 0]} />
            <meshStandardMaterial color="#122f38" emissive="#5c4a25" emissiveIntensity={0.5} metalness={0.5} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0, 0.04]}>
            <torusGeometry args={[0.32, 0.02, 8, 40]} />
            <meshBasicMaterial ref={(node) => { outRings.current[i] = node }} color="#ffcd75" transparent opacity={0.35} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.46, 0.05]}>
            <sphereGeometry args={[0.055, 12, 10]} />
            <meshStandardMaterial ref={(node) => { outLeds.current[i] = node }} color="#ffcd75" emissive="#ffcd75" emissiveIntensity={0.5} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Curved connection paths */}
      {curves.map((entry, i) => (
        <mesh key={`tube-${i}`} geometry={tubes[i]}>
          <meshBasicMaterial
            ref={(node) => {
              if (entry.dir === 'in') inTubes.current[i] = node
              else outTubes.current[i - 3] = node
            }}
            color={entry.dir === 'in' ? '#72e1c1' : '#ffcd75'}
            transparent
            opacity={0.2}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Data packets */}
      {curves.map((entry, i) => (
        <mesh key={`packet-${i}`} ref={(node) => { packets.current[i] = node }} visible={false}>
          <sphereGeometry args={[0.062, 12, 10]} />
          <meshBasicMaterial color={entry.dir === 'in' ? '#72e1c1' : '#ffcd75'} toneMapped={false} />
        </mesh>
      ))}

      {/* Labels */}
      <sprite position={[-NODE_X, -1.4, 0.2]} scale={[1.05, 0.265, 1]}>
        <spriteMaterial map={labels.input} transparent opacity={0.62} depthWrite={false} toneMapped={false} />
      </sprite>
      <sprite position={[0, 1.02, 0.3]} scale={[1.15, 0.263, 1]}>
        <spriteMaterial map={labels.core} transparent opacity={0.75} depthWrite={false} toneMapped={false} />
      </sprite>
      <sprite position={[NODE_X, -1.4, 0.2]} scale={[1.05, 0.265, 1]}>
        <spriteMaterial map={labels.output} transparent opacity={0.62} depthWrite={false} toneMapped={false} />
      </sprite>
      <sprite position={[0, -1.82, 0.3]} scale={[1.85, 0.317, 1]}>
        <spriteMaterial map={labels.note} transparent opacity={0.72} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  )
}
