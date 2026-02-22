const PLAYER_SIZE = 30
const MAP_SIZE    = 600

export function resolveWalls(walls, x, y) {
  for (const w of walls) {
    if (
      x < w.x + w.w &&
      x + PLAYER_SIZE > w.x &&
      y < w.y + w.h &&
      y + PLAYER_SIZE > w.y
    ) {
      const overlapLeft   = (x + PLAYER_SIZE) - w.x
      const overlapRight  = (w.x + w.w) - x
      const overlapTop    = (y + PLAYER_SIZE) - w.y
      const overlapBottom = (w.y + w.h) - y
      const minX = Math.min(overlapLeft, overlapRight)
      const minY = Math.min(overlapTop,  overlapBottom)

      if (minX < minY) {
        x = overlapLeft < overlapRight ? w.x - PLAYER_SIZE : w.x + w.w
      } else {
        y = overlapTop < overlapBottom ? w.y - PLAYER_SIZE : w.y + w.h
      }
    }
  }
  return {
    x: Math.max(0, Math.min(MAP_SIZE - PLAYER_SIZE, x)),
    y: Math.max(0, Math.min(MAP_SIZE - PLAYER_SIZE, y)),
  }
}