import { useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import RoundedBox from './RoundedBox'
import { Html } from '@react-three/drei'
import { createMonitorTexture } from '../textures/monitorTexture'
import { endingStrength, scrollToChapter, world } from '../../../utils/world'

function bend(geometry) {
  const vertices = geometry.attributes.position
  for (let i = 0; i < vertices.count; i++) vertices.setZ(i, vertices.getX(i) ** 2 * .022)
  vertices.needsUpdate = true
  geometry.computeVertexNormals()
}

export default function Monitor() {
  const texture = useMemo(() => createMonitorTexture(), [])
  const [hovered, setHovered] = useState(false)
  const screenMat = useRef()
  const barMat = useRef()
  useFrame((_, delta) => {
    const ending = endingStrength()
    const target = 0.19 + ending * 1.15 + (hovered ? 0.5 : 0)
    if (screenMat.current) {
      screenMat.current.emissiveIntensity = MathUtils.damp(screenMat.current.emissiveIntensity, target, 8, delta)
    }
    if (barMat.current) {
      barMat.current.emissiveIntensity = MathUtils.damp(barMat.current.emissiveIntensity, 1.2 + ending * 1.6, 8, delta)
    }
  })

  const open = () => scrollToChapter('projects')

  return (
    <group name="MonitorRoot" position={[1.15, 3.55, -1.08]} rotation={[0, -.03, 0]}>
      <RoundedBox
        args={[4.5, 2.55, .18]}
        radius={.12}
        smoothness={8}
        castShadow
        onPointerEnter={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
        onPointerLeave={() => { setHovered(false); document.body.style.cursor = 'default' }}
        onClick={(e) => { e.stopPropagation(); open() }}
      >
        <meshStandardMaterial color="#080b0d" roughness={.16} metalness={.72} />
      </RoundedBox>
      <mesh name="MonitorScreen" position={[0, 0, .095]}>
        <planeGeometry args={[4.23, 2.25, 40, 1]} onUpdate={bend} />
        <meshStandardMaterial
          ref={screenMat}
          map={texture}
          color="#b9cbd3"
          emissive="#ffd58a"
          emissiveMap={texture}
          emissiveIntensity={.19}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, -1.19, .1]}>
        <boxGeometry args={[.9, .025, .025]} />
        <meshStandardMaterial ref={barMat} color="#72e1c1" emissive="#72e1c1" emissiveIntensity={1.2} />
      </mesh>
      {hovered && world.active === 'entry' && (
        <Html position={[0, 1.55, .2]} center><span className="scene-tooltip">Explore Projects</span></Html>
      )}
      <mesh position={[0, -1.55, -.08]} castShadow>
        <boxGeometry args={[.18, 1.15, .18]} />
        <meshStandardMaterial color="#15191b" metalness={.8} roughness={.22} />
      </mesh>
      <RoundedBox args={[1.7, .09, .8]} radius={.04} smoothness={4} position={[0, -2.165, .18]} castShadow>
        <meshStandardMaterial color="#171b1d" metalness={.75} roughness={.22} />
      </RoundedBox>
    </group>
  )
}
