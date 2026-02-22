// src/components/GameCanvas.jsx
// Owns both canvas elements. Uses useRef to access the DOM nodes
// and useEffect to redraw whenever walls change.
// The FOV canvas is drawn every animation frame from the game loop in App.jsx
// via an imperative ref exposed through forwardRef.

import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react'
import { renderFOV } from '../utils/fov'

const MAP_SIZE = 600

// GameCanvas forwards a `fovRef` handle so App.jsx can call
// fovRef.current.drawFOV(x, y, isIt, walls) from the game loop.
const GameCanvas = forwardRef(function GameCanvas({ walls }, ref) {
  const wallCanvasRef = useRef(null)
  const fovCanvasRef  = useRef(null)

  // Redraw walls whenever the wall layout changes
  useEffect(() => {
    const ctx = wallCanvasRef.current?.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, MAP_SIZE, MAP_SIZE)

    for (const w of walls) {
      // Wall body
      ctx.fillStyle = '#3a4f5e'
      ctx.fillRect(w.x, w.y, w.w, w.h)

      // Glowing edge
      ctx.strokeStyle = '#00d2ff55'
      ctx.lineWidth   = 1.5
      ctx.strokeRect(w.x, w.y, w.w, w.h)

      // Top/left highlight strip
      ctx.fillStyle = '#5a7a8a'
      if (w.w > w.h) ctx.fillRect(w.x, w.y, w.w, 3)
      else           ctx.fillRect(w.x, w.y, 3, w.h)
    }
  }, [walls])

  // Expose drawFOV to the parent (App.jsx) for the game loop
  useImperativeHandle(ref, () => ({
    drawFOV(x, y, isIt, walls) {
      const ctx = fovCanvasRef.current?.getContext('2d')
      if (!ctx) return []
      return renderFOV(ctx, x, y, isIt, walls, MAP_SIZE)
    },
  }))

  return (
    <>
      <canvas
        ref={wallCanvasRef}
        width={MAP_SIZE}
        height={MAP_SIZE}
        style={styles.wallCanvas}
      />
      <canvas
        ref={fovCanvasRef}
        width={MAP_SIZE}
        height={MAP_SIZE}
        style={styles.fovCanvas}
      />
    </>
  )
})

export default GameCanvas

const styles = {
  wallCanvas: {
    position: 'absolute', top: 0, left: 0,
    width: MAP_SIZE, height: MAP_SIZE,
    pointerEvents: 'none',
    zIndex: 1,
  },
  fovCanvas: {
    position: 'absolute', top: 0, left: 0,
    width: MAP_SIZE, height: MAP_SIZE,
    pointerEvents: 'none',
    zIndex: 3,
  },
}
