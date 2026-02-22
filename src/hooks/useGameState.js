import { useState, useEffect, useRef } from 'react'
import socket from '../socket'

export function useGameState() {
  const [players, setPlayers]         = useState({})
  const [walls, setWalls]             = useState([])
  const [myId, setMyId]               = useState(null)
  const [gameTime, setGameTime]       = useState(60)
  const [leaderboard, setLeaderboard] = useState({})
  const [isSlowed, setIsSlowed]       = useState(false)

  const slowTimerRef = useRef(null)

  useEffect(() => {
    socket.on('connect', () => setMyId(socket.id))
    socket.on('walls', (newWalls) => setWalls(newWalls))
    socket.on('updatePlayers', (serverPlayers) => setPlayers({ ...serverPlayers }))
    socket.on('gameState', ({ gameTime, leaderboard }) => {
      setGameTime(gameTime)
      setLeaderboard({ ...leaderboard })
    })
    socket.on('youGotTagged', () => {
      setIsSlowed(true)
      if (slowTimerRef.current) clearTimeout(slowTimerRef.current)
      slowTimerRef.current = setTimeout(() => setIsSlowed(false), 2000)
    })

    return () => {
      socket.off('connect')
      socket.off('walls')
      socket.off('updatePlayers')
      socket.off('gameState')
      socket.off('youGotTagged')
      if (slowTimerRef.current) clearTimeout(slowTimerRef.current)
    }
  }, [])

  return { players, walls, myId, gameTime, leaderboard, isSlowed }
}