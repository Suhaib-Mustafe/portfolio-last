export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

export function smootherstep(value, min, max) {
  const x = clamp((value - min) / (max - min), 0, 1)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

export function lerp(start, end, amount) {
  return start + (end - start) * amount
}

export function degToRad(degrees) {
  return degrees * Math.PI / 180
}
