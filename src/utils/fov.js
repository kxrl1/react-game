const FOV_TAGGER_RADIUS = 120
const FOV_RUNNER_RADIUS = 280
const RAY_COUNT         = 360

function wallsToSegments(walls) {
  const segs = []
  for (const w of walls) {
    const r = w.x + w.w, b = w.y + w.h
    segs.push([w.x, w.y, r,   w.y])
    segs.push([r,   w.y, r,   b  ])
    segs.push([r,   b,   w.x, b  ])
    segs.push([w.x, b,   w.x, w.y])
  }
  return segs
}

function boundarySegments(size) {
  return [
    [0,    0,    size, 0   ],
    [size, 0,    size, size],
    [size, size, 0,    size],
    [0,    size, 0,    0   ],
  ]
}

function rayHit(ox, oy, dx, dy, x1, y1, x2, y2) {
  const ex = x2 - x1, ey = y2 - y1
  const denom = dx * ey - dy * ex
  if (Math.abs(denom) < 1e-10) return null
  const tx = x1 - ox, ty = y1 - oy
  const t = (tx * ey - ty * ex) / denom
  const u = (tx * dy - ty * dx) / denom
  return (t >= 0 && u >= 0 && u <= 1) ? t : null
}

function castRay(ox, oy, angle, maxDist, segments) {
  const dx = Math.cos(angle), dy = Math.sin(angle)
  let dist = maxDist
  for (const [x1, y1, x2, y2] of segments) {
    const t = rayHit(ox, oy, dx, dy, x1, y1, x2, y2)
    if (t !== null && t < dist) dist = t
  }
  return { x: ox + dx * dist, y: oy + dy * dist }
}

export function pointInPolygon(polygon, px, py) {
  let inside = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x, yi = polygon[i].y
    const xj = polygon[j].x, yj = polygon[j].y
    const intersect = ((yi > py) !== (yj > py)) &&
      (px < (xj - xi) * (py - yi) / (yj - yi) + xi)
    if (intersect) inside = !inside
  }
  return inside
}

export function renderFOV(ctx, viewerX, viewerY, isIt, walls, mapSize) {
  const radius = isIt ? FOV_TAGGER_RADIUS : FOV_RUNNER_RADIUS
  const cx = viewerX + 15
  const cy = viewerY + 15

  const segments = [...wallsToSegments(walls), ...boundarySegments(mapSize)]

  const litPoints = []
  for (let i = 0; i < RAY_COUNT; i++) {
    const angle = (i / RAY_COUNT) * Math.PI * 2
    litPoints.push(castRay(cx, cy, angle, radius, segments))
  }

  ctx.clearRect(0, 0, mapSize, mapSize)
  ctx.fillStyle = 'rgba(0,0,0,0.93)'
  ctx.fillRect(0, 0, mapSize, mapSize)

  ctx.globalCompositeOperation = 'destination-out'
  ctx.beginPath()
  ctx.moveTo(litPoints[0].x, litPoints[0].y)
  for (let i = 1; i < litPoints.length; i++) ctx.lineTo(litPoints[i].x, litPoints[i].y)
  ctx.closePath()

  const grad = ctx.createRadialGradient(cx, cy, radius * 0.65, cx, cy, radius)
  grad.addColorStop(0, 'rgba(0,0,0,1)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = grad
  ctx.fill()

  ctx.globalCompositeOperation = 'source-over'

  const glowColor = isIt ? 'rgba(255,50,50,0.12)' : 'rgba(0,210,255,0.07)'
  const glowGrad  = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.8)
  glowGrad.addColorStop(0, glowColor)
  glowGrad.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glowGrad
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fill()

  return litPoints
}