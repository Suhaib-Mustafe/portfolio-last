import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import RoundedBox from './objects/RoundedBox'
import { journey } from '../../data/journey'

function timelineTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 800
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createLinearGradient(0, 0, 1200, 800)
  gradient.addColorStop(0, '#0a2633')
  gradient.addColorStop(1, '#06151f')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#ffcd75'
  ctx.font = '700 38px Poppins, sans-serif'
  ctx.fillText('EDUCATION & LEARNING', 64, 82)
  ctx.fillStyle = '#9db5bf'
  ctx.font = '500 19px Poppins, sans-serif'
  ctx.fillText('PERSONAL TIMELINE  ·  COMPLETED / PLANNED', 66, 120)
  ctx.strokeStyle = 'rgba(114,225,193,.55)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(66, 150)
  ctx.lineTo(1134, 150)
  ctx.stroke()

  journey.forEach((item, index) => {
    const y = 218 + index * 108
    const planned = item.status === 'planned' || item.status === 'future'
    ctx.fillStyle = planned ? '#ffcd75' : '#72e1c1'
    ctx.beginPath()
    ctx.arc(79, y - 8, 7, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#eef7f7'
    ctx.font = '600 25px Poppins, sans-serif'
    ctx.fillText(item.title, 104, y)
    ctx.fillStyle = '#9db5bf'
    ctx.font = '500 19px Poppins, sans-serif'
    ctx.fillText(item.period, 104, y + 31)
    ctx.textAlign = 'right'
    ctx.fillStyle = planned ? '#ffcd75' : '#72e1c1'
    ctx.font = '600 17px Poppins, sans-serif'
    ctx.fillText(planned ? 'PLANNED' : 'COMPLETED', 1134, y)
    ctx.textAlign = 'left'
    if (index < journey.length - 1) {
      ctx.strokeStyle = 'rgba(184,203,211,.13)'
      ctx.beginPath()
      ctx.moveTo(104, y + 55)
      ctx.lineTo(1134, y + 55)
      ctx.stroke()
    }
  })

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export default function EducationWall() {
  const texture = useMemo(() => timelineTexture(), [])
  useEffect(() => () => texture.dispose(), [texture])

  return (
    <group position={[5.75, 5.15, -4.76]}>
      <RoundedBox args={[3.38, 2.3, 0.16]} radius={0.08} smoothness={5}>
        <meshStandardMaterial color="#9b7440" metalness={0.74} roughness={0.27} />
      </RoundedBox>
      <mesh position={[0, 0, 0.087]}>
        <planeGeometry args={[3.18, 2.12]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.22, 0.08]}>
        <boxGeometry args={[2.12, 0.035, 0.025]} />
        <meshStandardMaterial color="#72e1c1" emissive="#246c64" emissiveIntensity={0.45} />
      </mesh>
    </group>
  )
}
