import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { skillCategories } from '../../../data/skills'
import { world, localOf, phase } from '../../../utils/world'
import { ui } from '../../../utils/uiState'
import { technologyPillTexture, categoryLabelTexture } from './textures'
import { identityMaps } from '../textures/identity'

const CORE = [0.55, 3.16, -2.45]
const RX = 2.72
const RY = 1.92

function ellipseGeometry(rx, ry, segments = 112) {
  const points = []
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2
    points.push(new THREE.Vector3(Math.cos(a) * rx, Math.sin(a) * ry, 0))
  }
  return new THREE.BufferGeometry().setFromPoints(points)
}

export default function TechnologyUniverse() {
  const root = useRef()
  const core = useRef()
  const wire = useRef()
  const catGroups = useRef([])
  const ringMats = useRef([])
  const labelMats = useRef([])
  const labelSprites = useRef([])
  const pillMats = useRef([])
  const pillSprites = useRef([])
  const geometry = useMemo(() => ellipseGeometry(RX, RY), [])
  const identity = useMemo(() => identityMaps(), [])
  const categories = useMemo(() => skillCategories.map((category) => ({
    ...category,
    label: categoryLabelTexture(category),
    pills: category.technologies.map((name) => ({ name, texture: technologyPillTexture(name) })),
  })), [])

  useFrame((state, delta) => {
    const active = !world.reduced && world.active === 'skills'
    if (!root.current) return
    root.current.visible = active
    if (!active) return
    const local = localOf('skills')
    const enter = phase(local, 0, 0.14)
    root.current.scale.setScalar(0.84 + 0.16 * enter)
    const t = state.clock.elapsedTime
    const selected = Math.max(0, Math.min(categories.length - 1, ui.skillIndex))

    if (core.current) {
      core.current.rotation.y = Math.sin(t * 0.32) * 0.22 + ui.pointerX * 0.14
      core.current.rotation.x = Math.cos(t * 0.26) * 0.1 - ui.pointerY * 0.08
    }
    if (wire.current) {
      wire.current.rotation.y += delta * 0.22
      wire.current.rotation.x += delta * 0.11
    }

    for (let i = 0; i < categories.length; i++) {
      const group = catGroups.current[i]
      const isSelected = i === selected
      if (group) {
        const targetX = isSelected ? 0.1 : 0.92 + i * 0.1
        const targetY = isSelected ? 0 : (i - 2) * 0.4
        const targetZ = isSelected ? Math.sin(t * 0.1) * 0.12 : -0.08 - (i - selected) * 0.22
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetX, 4.5, delta)
        group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetY, 4.5, delta)
        if (isSelected) group.rotation.z += delta * 0.055
        else group.rotation.z = THREE.MathUtils.damp(group.rotation.z, (i - selected) * 0.24, 3, delta)
        group.position.x = THREE.MathUtils.damp(group.position.x, isSelected ? 0 : (i < selected ? -0.34 : 0.34), 4, delta)
        group.position.y = THREE.MathUtils.damp(group.position.y, isSelected ? 0 : (i - 2) * 0.05, 4, delta)
        group.position.z = THREE.MathUtils.damp(group.position.z, targetZ + 0.6, 4.5, delta)
        const targetScale = isSelected ? 1 : 0.7
        const s = THREE.MathUtils.damp(group.scale.x, targetScale, 4.5, delta)
        group.scale.setScalar(s)
      }
      const ringMat = ringMats.current[i]
      if (ringMat) {
        const target = isSelected ? 0.62 : 0.16
        ringMat.opacity = THREE.MathUtils.damp(ringMat.opacity, target, 5, delta)
        ringMat.color.set(isSelected ? '#72e1c1' : '#2f6472')
      }
      const labelMat = labelMats.current[i]
      const labelSprite = labelSprites.current[i]
      if (labelMat) {
        const target = isSelected ? 0.95 : 0.34
        labelMat.opacity = THREE.MathUtils.damp(labelMat.opacity, target, 5, delta)
      }
      if (labelSprite) {
        const selectedScale = isSelected ? 1 : 0.72
        labelSprite.scale.set(
          THREE.MathUtils.damp(labelSprite.scale.x, 2.15 * selectedScale, 5, delta),
          THREE.MathUtils.damp(labelSprite.scale.y, 0.45 * selectedScale, 5, delta),
          1,
        )
        labelSprite.position.z = isSelected ? 0.62 : 0.1
      }
      const mats = pillMats.current[i] || []
      const sprites = pillSprites.current[i] || []
      for (let j = 0; j < mats.length; j++) {
        const mat = mats[j]
        const sprite = sprites[j]
        if (!mat) continue
        const isHovered = isSelected && ui.hoverTech === categories[i].pills[j].name
        const target = isSelected ? 1 : 0
        mat.opacity = THREE.MathUtils.damp(mat.opacity, target, 5, delta)
        mat.color.set(isHovered ? '#ffd98d' : '#ffffff')
        if (sprite) {
          const size = isHovered ? 1.12 : 1
          sprite.scale.x = THREE.MathUtils.damp(sprite.scale.x, 1.42 * size, 8, delta)
          sprite.scale.y = THREE.MathUtils.damp(sprite.scale.y, 0.33 * size, 8, delta)
        }
      }
    }
  })

  return (
    <group ref={root} name="TechnologyUniverse" position={CORE} visible={false}>
      <pointLight position={[1.8, 1.1, 2.2]} color="#72e1c1" intensity={11} distance={8} decay={2} />
      <pointLight position={[-1.9, 0.9, 1.6]} color="#ffcd75" intensity={5} distance={6} decay={2} />

      <group ref={core} name="UniverseCore">
        <mesh ref={wire}>
          <icosahedronGeometry args={[0.62, 1]} />
          <meshBasicMaterial color="#72e1c1" wireframe transparent opacity={0.55} toneMapped={false} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[0.4, 2]} />
          <meshStandardMaterial color="#082536" emissive="#0f5f66" emissiveIntensity={0.95} roughness={0.25} metalness={0.55} />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
          <torusGeometry args={[0.9, 0.014, 8, 72]} />
          <meshBasicMaterial color="#ffcd75" transparent opacity={0.65} toneMapped={false} />
        </mesh>
        <mesh rotation={[1.1, 0.5, 0.4]}>
          <torusGeometry args={[1.16, 0.01, 8, 72]} />
          <meshBasicMaterial color="#72e1c1" transparent opacity={0.38} toneMapped={false} />
        </mesh>
        <sprite position={[0, 0, 0.72]} scale={[1.02, 0.78, 1]}>
          <spriteMaterial map={identity.mark} transparent depthWrite={false} toneMapped={false} opacity={0.95} />
        </sprite>
      </group>

      {categories.map((category, i) => {
        const count = category.pills.length
        return (
          <group
            key={category.id}
            ref={(node) => { catGroups.current[i] = node }}
            name={`Orbit-${category.id}`}
          >
            <lineLoop geometry={geometry}>
              <lineBasicMaterial
                ref={(node) => { ringMats.current[i] = node }}
                color="#72e1c1"
                transparent
                opacity={0}
                toneMapped={false}
              />
            </lineLoop>
            {category.pills.map((pill, j) => {
              const angle = -Math.PI / 2 + (j / count) * Math.PI * 2 + Math.PI / count
              const x = Math.cos(angle) * RX
              const y = Math.sin(angle) * RY
              return (
                <sprite
                  key={pill.name}
                  ref={(node) => {
                    if (!pillSprites.current[i]) pillSprites.current[i] = []
                    pillSprites.current[i][j] = node
                  }}
                  position={[x, y, 0.12]}
                  scale={[1.42, 0.33, 1]}
                >
                  <spriteMaterial
                    ref={(node) => {
                      if (!pillMats.current[i]) pillMats.current[i] = []
                      pillMats.current[i][j] = node
                    }}
                    map={pill.texture}
                    transparent
                    opacity={0}
                    depthWrite={false}
                    toneMapped={false}
                  />
                </sprite>
              )
            })}
            <sprite
              ref={(node) => { labelSprites.current[i] = node }}
              position={[0, -RY - 0.46, 0.1]}
              scale={[2.15, 0.45, 1]}
            >
              <spriteMaterial
                ref={(node) => { labelMats.current[i] = node }}
                map={category.label}
                transparent
                opacity={0}
                depthWrite={false}
                toneMapped={false}
              />
            </sprite>
          </group>
        )
      })}
    </group>
  )
}
