import React, { useRef, useEffect, useState, useCallback } from 'react'
import socket from './socket'
import { useGameState } from './hooks/useGameState'
import { useInput }     from './hooks/useInput'
import { resolveWalls } from './utils/wallCollision'
import HUD         from './components/HUD'
import GameCanvas  from './components/GameCanvas'
import PlayerLayer from './components/PlayerLayer'

const MAP_SIZE    = 600
const BASE_SPEED  = 4
const SLOW_SPEED  = 2

export default function App() {
  const { players, walls, myId, gameTime, leaderboard, isSlowed } = useGameState()
  const keys = useInput()

  const positionRef  = useRef({ x: 60, y: 60 })
  const wallsRef     = useRef([])
  const isSlowedRef  = useRef(false)
  const myIdRef      = useRef(null)
  const playersRef   = useRef({})
  const rafRef       = useRef(null)
  const canvasRef    = useRef(null)

  const [litPolygon, setLitPolygon] = useState([])

  useEffect(() => { wallsRef.current    = walls    }, [walls])
  useEffect(() => { isSlowedRef.current = isSlowed }, [isSlowed])
  useEffect(() => { myIdRef.current     = myId     }, [myId])
  useEffect(() => { playersRef.current  = players  }, [players])

const hasSpawned = useRef(false)

useEffect(() => {
  hasSpawned.current = false
}, [walls])

useEffect(() => {
  const me = players[myId]
  if (me && !hasSpawned.current) {
    positionRef.current.x = me.x
    positionRef.current.y = me.y
    hasSpawned.current = true
  }
}, [myId]) // only runs when myId first appears

  const gameLoop = useCallback(() => {
    const speed = isSlowedRef.current ? SLOW_SPEED : BASE_SPEED
    const pos   = positionRef.current
    const k     = keys.current

    let nx = pos.x
    let ny = pos.y
    if (k['w'] || k['arrowup'])    ny -= speed
    if (k['s'] || k['arrowdown'])  ny += speed
    if (k['a'] || k['arrowleft'])  nx -= speed
    if (k['d'] || k['arrowright']) nx += speed

    const resolved = resolveWalls(wallsRef.current, nx, ny)
    positionRef.current = resolved

    socket.emit('move', resolved)

    const id = myIdRef.current
    const me = playersRef.current[id]
    if (canvasRef.current && me) {
      const poly = canvasRef.current.drawFOV(
        resolved.x, resolved.y, me.isIt, wallsRef.current
      )
      if (poly?.length) setLitPolygon(poly)
    }

    rafRef.current = requestAnimationFrame(gameLoop)
  }, [keys])

  useEffect(() => {
    rafRef.current = requestAnimationFrame(gameLoop)
    return () => cancelAnimationFrame(rafRef.current)
  }, [gameLoop])

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>2D Multiplayer Tag</h1>

      <HUD
        gameTime={gameTime}
        leaderboard={leaderboard}
        players={players}
        myId={myId}
      />

      <div style={styles.game}>
        <GameCanvas ref={canvasRef} walls={walls} />
        <PlayerLayer
          players={players}
          myId={myId}
          litPolygon={litPolygon}
        />
      </div>

      <style>{`
        @keyframes blink { to { opacity: 1; } }
      `}</style>
    </div>
  )
}

const styles = {
  page: {
    margin: 0,
    fontFamily: "'Segoe UI', sans-serif",
    background: 'linear-gradient(135deg, #1e1e2f, #2c3e50)',
    minHeight: '100vh',
    color: 'white',
    textAlign: 'center',
    paddingTop: 20,
  },
  title: {
    fontSize: 32,
    letterSpacing: 2,
    marginBottom: 16,
  },
  game: {
    width: MAP_SIZE,
    height: MAP_SIZE,
    margin: '0 auto 30px auto',
    background: 'radial-gradient(circle at center, #2f3542, #1e272e)',
    border: '4px solid #00d2ff',
    borderRadius: 12,
    position: 'relative',
    boxShadow: '0 0 40px rgba(0,210,255,0.4)',
    overflow: 'hidden',
  },
}