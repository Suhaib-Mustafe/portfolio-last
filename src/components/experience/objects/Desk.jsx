import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

export default function Desk() {
  const walnut = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 512
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#352016'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    for (let i = 0; i < 180; i++) {
      const y = i * 3
      ctx.beginPath()
      ctx.moveTo(-20, y)
      ctx.bezierCurveTo(240, y + 18 * Math.sin(i), 690, y - 12 * Math.cos(i), 1044, y + 10)
      ctx.strokeStyle = i % 4 === 0 ? 'rgba(125,73,45,.42)' : 'rgba(20,10,7,.24)'
      ctx.lineWidth = 1 + (i % 7)
      ctx.stroke()
    }
    const texture = new THREE.CanvasTexture(canvas)
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(2.2, 1)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return texture
  }, [])
  return (
    <group>
      <RoundedBox args={[9.8, .38, 3.6]} radius={.12} smoothness={5} position={[.5, 1.15, .2]} castShadow receiveShadow>
        <meshPhysicalMaterial map={walnut} color="#fff" roughness={.24} metalness={.03} clearcoat={.34} clearcoatRoughness={.28} />
      </RoundedBox>
      {[-3.8, 4.8].map((x) => (
        <group key={x}>
          <RoundedBox args={[.32, 1.12, 3.2]} radius={.06} position={[x, .58, .2]} castShadow>
            <meshStandardMaterial color="#24130d" roughness={.38} metalness={.12} />
          </RoundedBox>
          <RoundedBox args={[.62, .09, 3.35]} radius={.03} position={[x, .12, .2]} castShadow>
            <meshStandardMaterial color="#15100d" roughness={.32} metalness={.28} />
          </RoundedBox>
        </group>
      ))}
      <RoundedBox args={[7.8, .12, .16]} radius={.04} position={[.5, .46, -1.48]} castShadow>
        <meshStandardMaterial color="#1a100b" roughness={.42} metalness={.12} />
      </RoundedBox>
    </group>
  )
}
