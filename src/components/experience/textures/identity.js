import * as THREE from 'three'
import { monogramPaths } from '../../common/monogram'

function texture(width, height, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  paint(canvas.getContext('2d'))
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 4
  return map
}

let cached = null

// Identity textures are shared by the laptop screen and the digital portal so
// the wallpaper, monogram and typography stay pixel-identical across the cut.
export function identityMaps() {
  if (cached) return cached
  const mark = texture(608, 464, ctx => {
    ctx.scale(8, 8)
    const gold = ctx.createLinearGradient(0, 0, 76, 58)
    gold.addColorStop(0, '#fff0b1')
    gold.addColorStop(.52, '#FFCD75')
    gold.addColorStop(1, '#c58e38')
    ctx.strokeStyle = gold
    ctx.lineWidth = 7
    ctx.lineCap = 'square'
    for (const path of monogramPaths) ctx.stroke(new Path2D(path))
  })
  const background = texture(1548, 900, ctx => {
    const glow = ctx.createRadialGradient(950, 320, 40, 870, 410, 850)
    glow.addColorStop(0, '#103c49')
    glow.addColorStop(.45, '#082536')
    glow.addColorStop(1, '#03131D')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, 1548, 900)
    for (let i = 0; i < 16; i++) {
      ctx.beginPath()
      ctx.moveTo(-20, 480 + i * 20)
      ctx.bezierCurveTo(450, 1140 - i * 17, 1100, 910 + i * 20, 1580, 290 + i * 17)
      ctx.strokeStyle = i === 3 ? '#ffcd7580' : '#72e1c135'
      ctx.lineWidth = i === 3 ? 2 : 1.5
      ctx.stroke()
    }
  })
  function label(text, size, weight, color, spacing = 0) {
    return texture(1440, 160, ctx => {
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = color
      ctx.font = `${weight} ${size}px Poppins, sans-serif`
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`
      ctx.fillText(text, 720, 86)
    })
  }
  cached = {
    mark,
    background,
    name: label('Suhaib Mustafe', 116, 700, 'white'),
    title: label('Software Developer & AI Automation', 60, 500, '#72E1C1'),
    intro: label('SUHAIB.TECH', 84, 700, '#FFCD75', 10),
    introSub: label('SCROLL TO EXPLORE MY WORLD', 34, 500, '#72E1C1', 6),
  }
  return cached
}
