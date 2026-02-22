// walls.js — server-side random wall generator + collision resolution

const MAP_SIZE = 600;
const WALL_THICKNESS = 16;
const MIN_LENGTH = 60;
const MAX_LENGTH = 160;
const WALL_COUNT = 14;
const SAFE_MARGIN = 80;
const PLAYER_SIZE = 30;

function generateWalls() {
  const walls = [];
  for (let attempts = 0; walls.length < WALL_COUNT && attempts < 300; attempts++) {
    const horizontal = Math.random() > 0.5;
    const length = MIN_LENGTH + Math.random() * (MAX_LENGTH - MIN_LENGTH);
    let w, h;
    if (horizontal) { w = length; h = WALL_THICKNESS; }
    else             { w = WALL_THICKNESS; h = length; }

    const x = Math.random() * (MAP_SIZE - w);
    const y = Math.random() * (MAP_SIZE - h);

    if (x < SAFE_MARGIN && y < SAFE_MARGIN) continue;
    if (overlapsExisting(walls, { x, y, w, h }, 10)) continue;

    walls.push({ x, y, w, h });
  }
  return walls;
}

function overlapsExisting(walls, candidate, padding) {
  for (const wall of walls) {
    if (
      candidate.x < wall.x + wall.w + padding &&
      candidate.x + candidate.w + padding > wall.x &&
      candidate.y < wall.y + wall.h + padding &&
      candidate.y + candidate.h + padding > wall.y
    ) return true;
  }
  return false;
}

function pointInWall(walls, x, y) {
  for (const wall of walls) {
    if (x >= wall.x && x <= wall.x + wall.w &&
        y >= wall.y && y <= wall.y + wall.h) return true;
  }
  return false;
}

function safeSpawnPosition(walls) {
  let x, y, tries = 0;
  do {
    x = 20 + Math.random() * (MAP_SIZE - 60);
    y = 20 + Math.random() * (MAP_SIZE - 60);
    tries++;
  } while (pointInWall(walls, x, y) && tries < 100);
  return { x, y };
}

// Resolve a player AABB (x, y, size x size) out of all walls.
// Returns corrected { x, y }.
function resolveCollisions(walls, x, y) {
  const size = PLAYER_SIZE;

  for (const wall of walls) {
    // Check AABB overlap between player and wall
    if (
      x < wall.x + wall.w &&
      x + size > wall.x &&
      y < wall.y + wall.h &&
      y + size > wall.y
    ) {
      // Calculate overlap on each axis
      const overlapLeft   = (x + size) - wall.x;
      const overlapRight  = (wall.x + wall.w) - x;
      const overlapTop    = (y + size) - wall.y;
      const overlapBottom = (wall.y + wall.h) - y;

      // Push out on the axis with the smallest overlap (minimum penetration)
      const minX = Math.min(overlapLeft, overlapRight);
      const minY = Math.min(overlapTop, overlapBottom);

      if (minX < minY) {
        if (overlapLeft < overlapRight) x = wall.x - size;
        else                            x = wall.x + wall.w;
      } else {
        if (overlapTop < overlapBottom) y = wall.y - size;
        else                            y = wall.y + wall.h;
      }
    }
  }

  // Keep inside map bounds
  x = Math.max(0, Math.min(MAP_SIZE - size, x));
  y = Math.max(0, Math.min(MAP_SIZE - size, y));

  return { x, y };
}

module.exports = { generateWalls, safeSpawnPosition, pointInWall, resolveCollisions };