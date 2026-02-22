import { useEffect, useRef } from 'react'

export function useInput() {
  const keys = useRef({})

  useEffect(() => {
    const onDown = (e) => { keys.current[e.key.toLowerCase()] = true }
    const onUp   = (e) => { keys.current[e.key.toLowerCase()] = false }

    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup',   onUp)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup',   onUp)
    }
  }, [])

  return keys
}