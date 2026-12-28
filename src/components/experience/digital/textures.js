import * as THREE from 'three'

const FONT = 'Poppins, sans-serif'

function rr(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

function fitFont(ctx, text, maxWidth, weight, size, family = FONT) {
  let s = size
  for (; s > 8; s -= 1) {
    ctx.font = `${weight} ${s}px ${family}`
    if (ctx.measureText(text).width <= maxWidth) break
  }
  return s
}

export function canvasTexture(width, height, paint) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  const redraw = (fn = paint) => {
    ctx.clearRect(0, 0, width, height)
    fn(ctx, width, height)
    texture.needsUpdate = true
  }
  paint(ctx, width, height)
  return { canvas, ctx, texture, redraw }
}

/* ------------------------------------------------------------------ pills */
const techPills = new Map()

export function technologyPillTexture(name) {
  if (techPills.has(name)) return techPills.get(name)
  const { texture } = canvasTexture(448, 104, (ctx) => {
    rr(ctx, 4, 8, 440, 88, 44)
    ctx.fillStyle = 'rgba(4, 20, 29, 0.86)'
    ctx.fill()
    ctx.lineWidth = 2.5
    ctx.strokeStyle = 'rgba(114, 225, 193, 0.55)'
    ctx.stroke()
    ctx.save()
    ctx.translate(42, 52)
    ctx.rotate(Math.PI / 4)
    ctx.fillStyle = '#ffcd75'
    ctx.fillRect(-7, -7, 14, 14)
    ctx.restore()
    ctx.fillStyle = '#f2fbfb'
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    fitFont(ctx, name, 340, 600, 33)
    ctx.fillText(name, 72, 54)
  })
  techPills.set(name, texture)
  return texture
}

const categoryLabels = new Map()

export function categoryLabelTexture(category) {
  if (categoryLabels.has(category.id)) return categoryLabels.get(category.id)
  const { texture } = canvasTexture(720, 150, (ctx) => {
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'left'
    ctx.fillStyle = '#ffcd75'
    ctx.font = `700 36px ${FONT}`
    ctx.fillText(category.number, 26, 78)
    ctx.fillStyle = '#eef8f8'
    fitFont(ctx, category.title.toUpperCase(), 540, 600, 44)
    ctx.fillText(category.title.toUpperCase(), 104, 78)
  })
  categoryLabels.set(category.id, texture)
  return texture
}

/* --------------------------------------------------------------- journeys */
const yearLabels = new Map()
const journeyLabels = new Map()

export function journeyYearTexture(period) {
  const year = (period.match(/\d{4}/g) || [period])[0]
  if (yearLabels.has(year)) return yearLabels.get(year)
  const { texture } = canvasTexture(512, 300, (ctx) => {
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `800 196px ${FONT}`
    const grad = ctx.createLinearGradient(0, 60, 0, 250)
    grad.addColorStop(0, '#ffeab0')
    grad.addColorStop(.55, '#ffcd75')
    grad.addColorStop(1, '#c9933f')
    ctx.fillStyle = grad
    ctx.fillText(year, 256, 156)
  })
  yearLabels.set(year, texture)
  return texture
}

export function journeyLabelTexture(item) {
  if (journeyLabels.has(item.title)) return journeyLabels.get(item.title)
  const planned = item.status === 'planned' || item.status === 'future'
  const { texture } = canvasTexture(920, 250, (ctx) => {
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffcd75'
    ctx.font = `600 36px ${FONT}`
    ctx.fillText(item.period, 16, 52)
    ctx.fillStyle = '#ffffff'
    fitFont(ctx, item.title, 880, 700, 66)
    ctx.fillText(item.title, 16, 130)
    ctx.font = `600 26px ${FONT}`
    const tag = planned ? 'PLANNED' : 'COMPLETED'
    const width = ctx.measureText(tag).width + 44
    rr(ctx, 16, 180, width, 48, 24)
    ctx.lineWidth = 2
    ctx.strokeStyle = planned ? 'rgba(255,205,117,.7)' : 'rgba(114,225,193,.7)'
    ctx.stroke()
    ctx.fillStyle = planned ? '#ffcd75' : '#72e1c1'
    ctx.fillText(tag, 38, 205)
  })
  journeyLabels.set(item.title, texture)
  return texture
}

/* ----------------------------------------------------------- habit screen */
export function createHabitScreen(habits) {
  let state = habits
  const paint = (ctx, width, height) => {
    const bg = ctx.createLinearGradient(0, 0, width, height)
    bg.addColorStop(0, '#0a3140')
    bg.addColorStop(.5, '#061e2b')
    bg.addColorStop(1, '#031019')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)
    const glow = ctx.createRadialGradient(width * .72, 120, 10, width * .72, 120, 360)
    glow.addColorStop(0, 'rgba(114,225,193,.28)')
    glow.addColorStop(1, 'rgba(114,225,193,0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, width, height)

    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(255,255,255,.7)'
    ctx.font = `600 26px ${FONT}`
    ctx.textAlign = 'left'
    ctx.fillText('HabitFlow', 44, 62)
    ctx.textAlign = 'right'
    ctx.fillText('Today', width - 44, 62)

    const done = state.filter(Boolean).length
    const pct = Math.round((done / state.length) * 100)
    const cx = width / 2
    const cy = 300
    const radius = 118
    ctx.lineWidth = 22
    ctx.lineCap = 'round'
    ctx.strokeStyle = 'rgba(184,203,211,.14)'
    ctx.beginPath()
    ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    ctx.stroke()
    if (pct > 0) {
      ctx.strokeStyle = '#72e1c1'
      ctx.beginPath()
      ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pct) / 100)
      ctx.stroke()
    }
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffffff'
    ctx.font = `700 80px ${FONT}`
    ctx.fillText(`${pct}%`, cx, cy - 4)
    ctx.fillStyle = 'rgba(184,203,211,.85)'
    ctx.font = `500 26px ${FONT}`
    ctx.fillText(`${done} / ${state.length} completed`, cx, cy + 62)
    ctx.fillStyle = '#ffcd75'
    ctx.font = `600 22px ${FONT}`
    ctx.fillText("TODAY'S ROUTINE", cx, 486)

    const rows = [
      ['Morning reading', 0],
      ['Plan tomorrow', 1],
      ['Drink water', 2],
    ]
    rows.forEach(([label, index], row) => {
      const y = 540 + row * 122
      const checked = Boolean(state[index])
      rr(ctx, 40, y, width - 80, 100, 26)
      ctx.fillStyle = checked ? 'rgba(114,225,193,.13)' : 'rgba(255,255,255,.045)'
      ctx.fill()
      ctx.lineWidth = 2.5
      ctx.strokeStyle = checked ? 'rgba(114,225,193,.7)' : 'rgba(184,203,211,.18)'
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(94, y + 50, 24, 0, Math.PI * 2)
      ctx.fillStyle = checked ? '#72e1c1' : 'rgba(255,255,255,.04)'
      ctx.fill()
      ctx.strokeStyle = checked ? '#72e1c1' : 'rgba(184,203,211,.45)'
      ctx.lineWidth = 3
      ctx.stroke()
      if (checked) {
        ctx.beginPath()
        ctx.moveTo(82, y + 51)
        ctx.lineTo(91, y + 60)
        ctx.lineTo(107, y + 40)
        ctx.strokeStyle = '#03131d'
        ctx.lineWidth = 5
        ctx.lineCap = 'round'
        ctx.stroke()
      }
      ctx.textAlign = 'left'
      ctx.fillStyle = checked ? '#ffffff' : '#cfe0e5'
      ctx.font = `500 31px ${FONT}`
      ctx.fillText(label, 138, y + 52)
    })

    ctx.font = `600 20px ${FONT}`
    ctx.textAlign = 'center'
    ctx.fillStyle = 'rgba(184,203,211,.6)'
    ctx.fillText('THIS WEEK', cx, 900)
    const now = new Date()
    const start = new Date(now)
    start.setDate(now.getDate() - now.getDay())
    const labels = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
    const cell = (width - 88) / 7
    labels.forEach((letter, i) => {
      const day = new Date(start)
      day.setDate(start.getDate() + i)
      const x = 44 + cell * i + cell / 2
      const today = day.toDateString() === now.toDateString()
      rr(ctx, x - 26, 926, 52, 66, 18)
      if (today) {
        ctx.fillStyle = 'rgba(114,225,193,.16)'
        ctx.fill()
        ctx.strokeStyle = 'rgba(114,225,193,.75)'
        ctx.lineWidth = 2
        ctx.stroke()
      }
      ctx.fillStyle = today ? '#72e1c1' : 'rgba(184,203,211,.55)'
      ctx.font = `600 18px ${FONT}`
      ctx.fillText(letter, x, 944)
      ctx.fillStyle = today ? '#ffffff' : '#c6d9dd'
      ctx.font = `600 24px ${FONT}`
      ctx.fillText(String(day.getDate()), x, 972)
    })
  }
  const entry = canvasTexture(512, 1024, paint)
  return {
    texture: entry.texture,
    update(next) {
      state = next
      entry.redraw(paint)
    },
  }
}

/* -------------------------------------------------------- printer assets */
export function createPrinterDisplay() {
  let status = 'READY'
  let progress = 0
  const paint = (ctx, width, height) => {
    const bg = ctx.createLinearGradient(0, 0, width, height)
    bg.addColorStop(0, '#04161e')
    bg.addColorStop(1, '#020b11')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)
    ctx.strokeStyle = 'rgba(114,225,193,.35)'
    ctx.lineWidth = 4
    ctx.strokeRect(4, 4, width - 8, height - 8)
    ctx.textAlign = 'left'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(114,225,193,.65)'
    ctx.font = `600 22px ${FONT}`
    ctx.fillText('DAABACO PR-01', 26, 34)
    ctx.fillStyle = status === 'COMPLETE' ? '#ffcd75' : '#72e1c1'
    fitFont(ctx, status, width - 60, 700, 58)
    ctx.fillText(status, 26, 118)
    rr(ctx, 26, 196, width - 52, 20, 10)
    ctx.fillStyle = 'rgba(184,203,211,.14)'
    ctx.fill()
    if (progress > 0) {
      rr(ctx, 26, 196, Math.max(20, (width - 52) * Math.min(1, progress)), 20, 10)
      ctx.fillStyle = status === 'COMPLETE' ? '#ffcd75' : '#72e1c1'
      ctx.fill()
    }
  }
  const entry = canvasTexture(512, 256, paint)
  return {
    texture: entry.texture,
    update(nextStatus, nextProgress = 0) {
      if (nextStatus === status && Math.abs(nextProgress - progress) < 0.005) return
      status = nextStatus
      progress = nextProgress
      entry.redraw(paint)
    },
  }
}

const documentCache = new Map()

export function documentTexture(kind = 'brief') {
  if (documentCache.has(kind)) return documentCache.get(kind)
  const { texture } = canvasTexture(512, 724, (ctx, width, height) => {
    ctx.fillStyle = '#e9eee8'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#082536'
    ctx.fillRect(0, 0, width, 16)
    if (kind === 'printed') {
      ctx.fillStyle = '#082536'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.font = `800 58px ${FONT}`
      ctx.fillText('DAABACO', 44, 92)
      ctx.fillStyle = '#0c7f74'
      ctx.font = `600 20px ${FONT}`
      ctx.fillText('PRINT CONFIRMED', 46, 136)
      ctx.strokeStyle = 'rgba(8,37,54,.18)'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(44, 164)
      ctx.lineTo(width - 44, 164)
      ctx.stroke()
      ctx.fillStyle = '#1d3b48'
      ctx.font = `700 26px ${FONT}`
      ctx.fillText('Order Summary', 44, 206)
      const lines = [[44, 250, 380], [44, 292, 300], [44, 334, 340], [44, 376, 220], [44, 448, 360], [44, 490, 290], [44, 532, 330]]
      lines.forEach(([x, y, w]) => {
        rr(ctx, x, y, w, 12, 6)
        ctx.fillStyle = 'rgba(8,37,54,.16)'
        ctx.fill()
      })
      ctx.fillStyle = '#082536'
      ctx.font = `700 22px ${FONT}`
      ctx.fillText('Status: Printed', 44, 596)
      ctx.fillText('Daabaco — Online Printing', 44, 632)
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = i % 3 === 0 ? '#082536' : '#5a6d75'
        const w = i % 4 === 0 ? 6 : 3
        ctx.fillRect(44 + i * 9, 656, w, 28)
      }
    } else {
      ctx.fillStyle = '#082536'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.font = `800 46px ${FONT}`
      ctx.fillText('PROJECT BRIEF', 44, 88)
      ctx.fillStyle = '#ffcd75'
      ctx.fillRect(44, 118, 76, 6)
      ctx.fillStyle = '#1d3b48'
      ctx.font = `700 26px ${FONT}`
      ctx.fillText('HabitFlow', 44, 172)
      ctx.font = `500 20px ${FONT}`
      ctx.fillStyle = '#415965'
      ctx.fillText('Productivity & Habit Management', 44, 206)
      const lines = [[44, 256, 400], [44, 292, 350], [44, 328, 380], [44, 398, 300], [44, 434, 370], [44, 470, 260], [44, 540, 390], [44, 576, 330], [44, 612, 360]]
      lines.forEach(([x, y, w]) => {
        rr(ctx, x, y, w, 11, 5)
        ctx.fillStyle = 'rgba(8,37,54,.15)'
        ctx.fill()
      })
    }
  })
  documentCache.set(kind, texture)
  return texture
}

const brandCache = new Map()

export function textPlateTexture(text, { color = '#72e1c1', size = 72, weight = 800, spacing = 6, width = 640, height = 150 } = {}) {
  const key = `${text}-${color}-${size}-${weight}-${spacing}-${width}-${height}`
  if (brandCache.has(key)) return brandCache.get(key)
  const { texture } = canvasTexture(width, height, (ctx) => {
    ctx.fillStyle = color
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `${weight} ${size}px ${FONT}`
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`
    ctx.fillText(text, width / 2, height / 2 + 4)
  })
  brandCache.set(key, texture)
  return texture
}

/* ----------------------------------------------------------- contact UI */
export function createContactScreen() {
  const entry = canvasTexture(512, 1024, (ctx, width, height) => {
    const bg = ctx.createLinearGradient(0, 0, width, height)
    bg.addColorStop(0, '#123c4a')
    bg.addColorStop(.45, '#082536')
    bg.addColorStop(1, '#03131d')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, width, height)
    const glow = ctx.createRadialGradient(width * .5, 190, 10, width * .5, 190, 290)
    glow.addColorStop(0, 'rgba(114,225,193,.32)')
    glow.addColorStop(1, 'rgba(114,225,193,0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, width, height)

    ctx.save()
    ctx.translate(width / 2, 190)
    ctx.rotate(Math.PI / 4)
    ctx.strokeStyle = '#ffcd75'
    ctx.lineWidth = 4
    ctx.strokeRect(-66, -66, 132, 132)
    ctx.fillStyle = 'rgba(255,205,117,.08)'
    ctx.fillRect(-66, -66, 132, 132)
    ctx.restore()
    ctx.fillStyle = '#ffcd75'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `800 58px ${FONT}`
    ctx.fillText('SM', width / 2, 194)

    ctx.fillStyle = '#72e1c1'
    ctx.font = `600 22px ${FONT}`
    if ('letterSpacing' in ctx) ctx.letterSpacing = '4px'
    ctx.fillText('CONTACT', width / 2, 356)
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'

    ctx.fillStyle = '#ffffff'
    ctx.font = `700 58px ${FONT}`
    ctx.fillText("Let's build", width / 2, 446)
    ctx.fillStyle = '#72e1c1'
    ctx.fillText('something', width / 2, 514)
    ctx.fillText('together.', width / 2, 582)

    rr(ctx, 56, 668, width - 112, 92, 24)
    ctx.fillStyle = 'rgba(3,19,29,.55)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(114,225,193,.32)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = '#e9f7f6'
    ctx.font = `500 23px ${FONT}`
    ctx.fillText('suhaybmustafe548@gmail.com', width / 2, 714)

    ctx.fillStyle = 'rgba(184,203,211,.7)'
    ctx.font = `500 22px ${FONT}`
    ctx.fillText('Hargeisa, Somaliland', width / 2, 808)

    rr(ctx, width / 2 - 76, 954, 152, 8, 4)
    ctx.fillStyle = 'rgba(255,255,255,.35)'
    ctx.fill()
  })
  return entry.texture
}

export function workbenchPlateTexture(text) {
  return textPlateTexture(text, { color: '#bff1e6', size: 46, weight: 600, spacing: 3, width: 420, height: 96 })
}
