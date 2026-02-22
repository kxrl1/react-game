// src/components/PlayerLayer.jsx
import React from 'react'
import { pointInPolygon } from '../utils/fov'

const PLAYER_SIZE = 30

export default function PlayerLayer({ players, myId, litPolygon }) {
  return (
    <>
      {Object.entries(players).map(([id, p]) => {
        // Always show yourself; hide others that are outside the lit area
        if (id !== myId) {
          const cx = p.x + PLAYER_SIZE / 2
          const cy = p.y + PLAYER_SIZE / 2
          if (!pointInPolygon(litPolygon, cx, cy)) return null
        }

        return (
          <div
            key={id}
            style={{
              position: 'absolute',
              left: p.x,
              top:  p.y,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: PLAYER_SIZE,
              zIndex: 2,
            }}
          >
            {/* Name label */}
            <div style={styles.label}>
              {id === myId ? `${p.name} (You)` : p.name}
            </div>

            {/* Player dot */}
            <div
              style={{
                ...styles.dot,
                background:  p.isIt ? '#ff4757' : '#00d2ff',
                boxShadow:   p.isIt
                  ? '0 0 20px #ff4757'
                  : id === myId ? '0 0 15px white' : 'none',
                outline:     p.slowed    ? '3px solid orange' : 'none',
                opacity:     p.invincible ? 0.5 : 1,
                animation:   p.invincible ? 'blink 0.25s infinite alternate' : 'none',
              }}
            />
          </div>
        )
      })}
    </>
  )
}

const styles = {
  label: {
    fontSize: 11,
    color: 'white',
    whiteSpace: 'nowrap',
    marginBottom: 2,
    textShadow: '0 0 4px black, 0 0 4px black',
    pointerEvents: 'none',
  },
  dot: {
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    borderRadius: '50%',
  },
}
