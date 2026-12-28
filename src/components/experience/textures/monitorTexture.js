import * as THREE from 'three'

export function createMonitorTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  const bg = ctx.createRadialGradient(710, 180, 40, 512, 256, 620)
  bg.addColorStop(0, '#123a48')
  bg.addColorStop(.55, '#092733')
  bg.addColorStop(1, '#06151f')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1024, 512)
  const line = ctx.createLinearGradient(0, 0, 1024, 512)
  line.addColorStop(0, '#72e1c1')
  line.addColorStop(.5, '#1e7690')
  line.addColorStop(1, '#ffcd75')
  ctx.strokeStyle = line
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(-20, 340)
  ctx.bezierCurveTo(240, 420, 220, 140, 470, 220)
  ctx.bezierCurveTo(680, 290, 760, 70, 1044, 150)
  ctx.stroke()
  ctx.globalAlpha = .42
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(-20, 390)
  ctx.bezierCurveTo(260, 300, 520, 430, 1044, 260)
  ctx.stroke()
  ctx.globalAlpha = 1
  ctx.fillStyle = '#ffcd75'
  ctx.font = '700 156px Poppins, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('SM', 512, 300)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}
