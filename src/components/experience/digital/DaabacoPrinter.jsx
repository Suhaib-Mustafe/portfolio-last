import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import RoundedBox from '../objects/RoundedBox'
import { brushed } from '../textures/finish'
import { createPrinterDisplay, documentTexture, textPlateTexture } from './textures'
import { ui, PRINT_TIMING } from '../../../utils/uiState'
import { phase } from '../../../utils/world'

const lerp = MathUtils.lerp

export default function DaabacoPrinter() {
  const root = useRef()
  const feed = useRef()
  const feedMat = useRef()
  const printed = useRef()
  const statusMat = useRef()
  const statusLight = useRef()
  const slotMat = useRef()
  const display = useMemo(() => createPrinterDisplay(), [])
  const briefDoc = useMemo(() => documentTexture('brief'), [])
  const printedDoc = useMemo(() => documentTexture('printed'), [])
  const brand = useMemo(() => textPlateTexture('DAABACO', {
    color: '#d8f7f0', size: 84, weight: 800, spacing: 6, width: 640, height: 150,
  }), [])
  useFrame((state) => {
    const now = performance.now()
    let elapsed = -1
    if (ui.print.active) elapsed = Math.max(0, now - ui.print.start)
    else if (ui.print.done) elapsed = PRINT_TIMING.complete

    const t = state.clock.elapsedTime
    if (root.current) {
      root.current.position.y = Math.sin(t * 0.9) * 0.035 - 0.02
      root.current.rotation.y = 0.03 + Math.sin(t * 0.5) * 0.03 + ui.pointerX * 0.05
    }

    let label = 'READY'
    let lightColor = '#72e1c1'
    let lightPower = 0.72 + Math.sin(t * 2) * 0.18
    let progress = 0
    let printing = false
    if (elapsed >= 0) {
      if (elapsed < PRINT_TIMING.receive) {
        label = 'RECEIVING'
        lightColor = '#ffcd75'
        lightPower = 0.65 + Math.sin(t * 9) * 0.45
      } else if (elapsed < PRINT_TIMING.activate) {
        label = 'RECEIVED'
        lightColor = '#72e1c1'
        lightPower = 1.1
      } else if (elapsed < PRINT_TIMING.complete) {
        label = 'PRINTING'
        lightColor = '#72e1c1'
        lightPower = 1.3 + Math.sin(t * 10) * 0.55
        progress = phase(elapsed, PRINT_TIMING.feed, PRINT_TIMING.complete)
        printing = elapsed >= PRINT_TIMING.feed
      } else {
        label = 'COMPLETE'
        lightColor = '#ffcd75'
        lightPower = 1.5
        progress = 1
      }
    }
    display.update(label, progress)
    if (statusMat.current) {
      statusMat.current.emissive.set(lightColor)
      statusMat.current.emissiveIntensity = 1.1 + lightPower * 1.6
      statusMat.current.color.set(lightColor)
    }
    if (statusLight.current) {
      statusLight.current.color.set(lightColor)
      statusLight.current.intensity = 1.4 * lightPower
    }
    if (slotMat.current) {
      slotMat.current.emissiveIntensity = 0.25 + (printing || (elapsed >= 0 && elapsed < PRINT_TIMING.receive + 700) ? 0.9 : 0)
    }

    // Sheet approaches from the left, then disappears into the top tray.
    if (feed.current) {
      if (elapsed >= 0 && elapsed < PRINT_TIMING.receive + 80) {
        const u = phase(elapsed, 0, PRINT_TIMING.receive - 80)
        feed.current.visible = true
        feed.current.position.set(
          lerp(-2.55, -0.28, u),
          lerp(1.55, 0.84, u) + Math.sin(u * Math.PI) * 0.32,
          lerp(1.95, -0.22, u),
        )
        feed.current.rotation.set(
          lerp(-0.14, -1.42, u),
          lerp(-0.68, -0.04, u),
          lerp(-0.24, 0, u),
        )
        if (feedMat.current) feedMat.current.opacity = 1 - phase(elapsed, PRINT_TIMING.receive - 170, PRINT_TIMING.receive + 40)
      } else {
        feed.current.visible = false
      }
    }

    // Printed sheet grows out of the output slot, then leans onto the tray.
    if (printed.current) {
      if (elapsed >= PRINT_TIMING.feed) {
        const grow = phase(elapsed, PRINT_TIMING.feed, PRINT_TIMING.feed + 850)
        const lean = phase(elapsed, PRINT_TIMING.feed + 600, PRINT_TIMING.complete - 120)
        printed.current.visible = true
        printed.current.scale.y = Math.max(0.02, grow)
        printed.current.position.set(0, lerp(-0.37, -0.32, lean), 0.95)
        printed.current.rotation.x = lerp(0.05, -0.66, lean)
      } else {
        printed.current.visible = false
      }
    }
  })

  return (
    <group ref={root} name="DaabacoPrinter">
      {/* Main body and top cover */}
      <RoundedBox args={[2.9, 1.5, 1.7]} radius={0.12} smoothness={5} position={[0, -0.28, 0]} castShadow>
        <meshStandardMaterial color="#1b262d" metalness={0.5} roughness={0.4} envMapIntensity={0.9} />
      </RoundedBox>
      <RoundedBox args={[2.98, 0.2, 1.79]} radius={0.09} smoothness={5} position={[0, 0.54, 0]} castShadow>
        <meshStandardMaterial color="#26343e" metalness={0.55} roughness={0.34} />
      </RoundedBox>
      <RoundedBox args={[2.46, 0.94, 0.06]} radius={0.05} smoothness={4} position={[0, -0.24, 0.855]}>
        <meshStandardMaterial color="#0b1318" metalness={0.42} roughness={0.42} />
      </RoundedBox>
      {/* Gold accent strip + brand */}
      <mesh position={[0, 0.235, 0.893]}>
        <boxGeometry args={[2.32, 0.02, 0.022]} />
        <meshStandardMaterial {...brushed} color="#c79a4d" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[-0.5, 0.34, 0.892]}>
        <planeGeometry args={[1.16, 0.272]} />
        <meshBasicMaterial map={brand} transparent toneMapped={false} />
      </mesh>

      {/* Front panel vents */}
      {[0.02, -0.1, -0.22, -0.34].map((y) => (
        <mesh key={y} position={[-0.86, y - 0.06, 0.888]}>
          <boxGeometry args={[0.52, 0.026, 0.012]} />
          <meshStandardMaterial color="#050b0f" roughness={0.6} />
        </mesh>
      ))}

      {/* Control display + bezel */}
      <RoundedBox args={[1.04, 0.54, 0.05]} radius={0.05} smoothness={4} position={[0.64, 0.08, 0.89]}>
        <meshStandardMaterial color="#050c11" metalness={0.5} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0.64, 0.08, 0.92]}>
        <planeGeometry args={[0.95, 0.465]} />
        <meshBasicMaterial map={display.texture} toneMapped={false} />
      </mesh>
      {/* Control buttons */}
      {[
        { x: 0.3, color: '#72e1c1', glow: 0.9 },
        { x: 0.64, color: '#31434d', glow: 0.06 },
        { x: 0.98, color: '#ffcd75', glow: 0.85 },
      ].map(({ x, color, glow }) => (
        <RoundedBox key={x} args={[0.19, 0.075, 0.08]} radius={0.03} smoothness={3} position={[x, -0.32, 0.905]}>
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.35} metalness={0.3} />
        </RoundedBox>
      ))}

      {/* Status light */}
      <mesh position={[-1.08, 0.33, 0.905]}>
        <sphereGeometry args={[0.06, 16, 12]} />
        <meshStandardMaterial ref={statusMat} color="#72e1c1" emissive="#72e1c1" emissiveIntensity={2} roughness={0.25} toneMapped={false} />
      </mesh>
      <mesh position={[-1.08, 0.33, 0.89]}>
        <circleGeometry args={[0.085, 20]} />
        <meshStandardMaterial color="#0a1217" metalness={0.6} roughness={0.3} />
      </mesh>
      <pointLight ref={statusLight} position={[-1.08, 0.46, 1.12]} color="#72e1c1" intensity={1.2} distance={2.6} decay={2} />

      {/* Top input tray, paper guides and stack */}
      <RoundedBox args={[2.05, 0.09, 1.26]} radius={0.05} smoothness={4} position={[-0.24, 0.705, -0.18]} rotation={[-0.14, 0, 0]}>
        <meshStandardMaterial color="#111a20" metalness={0.5} roughness={0.4} />
      </RoundedBox>
      {[-0.86, 0.38].map((x) => (
        <RoundedBox key={x} args={[0.055, 0.2, 1.02]} radius={0.02} smoothness={3} position={[x, 0.8, -0.18]} rotation={[-0.14, 0, 0]}>
          <meshStandardMaterial color="#2a3a43" metalness={0.55} roughness={0.36} />
        </RoundedBox>
      ))}
      <RoundedBox args={[0.92, 0.05, 1.04]} radius={0.02} smoothness={3} position={[-0.24, 0.775, -0.18]} rotation={[-0.14, 0, 0]}>
        <meshStandardMaterial color="#e9eee8" roughness={0.85} metalness={0} />
      </RoundedBox>
      <RoundedBox args={[0.9, 0.018, 1.02]} radius={0.01} smoothness={2} position={[-0.235, 0.808, -0.18]} rotation={[-0.14, 0, 0]}>
        <meshStandardMaterial color="#f6f8f4" roughness={0.85} metalness={0} />
      </RoundedBox>

      {/* Feed mechanism visible between tray and body */}
      {[-0.06, 0.2].map((z) => (
        <group key={z} position={[0, 0.64, z + 0.28]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.075, 0.075, 1.62, 18]} />
            <meshStandardMaterial color="#3d4c55" metalness={0.62} roughness={0.35} />
          </mesh>
          {[-0.52, 0, 0.52].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.082, 0.082, 0.07, 18]} />
              <meshStandardMaterial color="#0a1014" roughness={0.55} />
            </mesh>
          ))}
        </group>
      ))}
      {[-0.93, 0.93].map((x) => (
        <mesh key={x} position={[x, 0.6, 0.28]}>
          <boxGeometry args={[0.06, 0.16, 0.5]} />
          <meshStandardMaterial color="#1d2b34" metalness={0.5} roughness={0.4} />
        </mesh>
      ))}

      {/* Output slot, glow and tray */}
      <mesh position={[0, -0.36, 0.885]}>
        <boxGeometry args={[1.4, 0.19, 0.08]} />
        <meshStandardMaterial color="#020608" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, -0.36, 0.93]}>
        <planeGeometry args={[1.24, 0.05]} />
        <meshBasicMaterial ref={slotMat} color="#72e1c1" transparent opacity={0.7} toneMapped={false} />
      </mesh>
      {[-0.275, -0.445].map((y) => (
        <mesh key={y} position={[0, y, 0.915]}>
          <boxGeometry args={[1.46, 0.032, 0.05]} />
          <meshStandardMaterial color="#33454f" metalness={0.6} roughness={0.32} />
        </mesh>
      ))}
      <RoundedBox args={[1.72, 0.07, 0.82]} radius={0.03} smoothness={4} position={[0, -1.0, 1.16]} rotation={[0.16, 0, 0]} castShadow>
        <meshStandardMaterial color="#1c2830" metalness={0.45} roughness={0.42} />
      </RoundedBox>
      {[-0.86, 0.86].map((x) => (
        <mesh key={x} position={[x, -0.96, 1.17]} rotation={[0.16, 0, 0]}>
          <boxGeometry args={[0.045, 0.07, 0.86]} />
          <meshStandardMaterial color="#31444e" metalness={0.55} roughness={0.35} />
        </mesh>
      ))}

      {/* Side seams & feet */}
      {[-1.02, 1.02].map((z) => (
        <mesh key={z} position={[0, -1.03, z * 0.68]}>
          <boxGeometry args={[2.94, 0.04, 0.04]} />
          <meshStandardMaterial color="#0b1216" roughness={0.5} />
        </mesh>
      ))}
      {[[-1.15, 1.15], [1.15, 1.15], [-1.15, -1.15], [1.15, -1.15]].map(([x, z], i) => (
        <mesh key={i} position={[x, -1.055, z * 0.68]}>
          <cylinderGeometry args={[0.08, 0.09, 0.06, 14]} />
          <meshStandardMaterial color="#0a0f12" roughness={0.6} />
        </mesh>
      ))}

      {/* Approaching digital document */}
      <mesh ref={feed} visible={false} position={[-2.5, 1.5, 2]}>
        <planeGeometry args={[0.8, 1.1]} />
        <meshBasicMaterial ref={feedMat} map={briefDoc} transparent side={2} toneMapped={false} />
      </mesh>

      {/* Printed document emerging from the slot */}
      <group ref={printed} visible={false} position={[0, -0.35, 0.95]}>
        <mesh position={[0, -0.465, 0]}>
          <planeGeometry args={[0.78, 0.93]} />
          <meshStandardMaterial
            map={printedDoc}
            emissiveMap={printedDoc}
            emissive="#ffffff"
            emissiveIntensity={0.22}
            roughness={0.82}
            metalness={0}
            side={2}
          />
        </mesh>
      </group>
    </group>
  )
}
