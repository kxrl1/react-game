// src/components/HUD.jsx
import React from 'react'

export default function HUD({ gameTime, leaderboard, players, myId }) {
  const sorted = Object.entries(leaderboard).sort((a, b) => b[1] - a[1])

  return (
    <div style={styles.hud}>
      <div style={styles.timer}>Time: {gameTime}</div>
      <div style={styles.leaderboard}>
        <strong>Leaderboard:</strong>
        {sorted.map(([id, score]) => {
          const name  = players[id]?.name ?? id.slice(0, 6)
          const isMe  = id === myId
          return (
            <div key={id} style={isMe ? styles.meEntry : styles.entry}>
              {isMe ? `★ ${name} (You)` : name}: {score}s
            </div>
          )
        })}
      </div>
    </div>
  )
}

const styles = {
  hud: {
    width: 600,
    margin: '0 auto 16px auto',
    textAlign: 'left',
    color: 'white',
    fontFamily: "'Segoe UI', sans-serif",
  },
  timer: {
    fontSize: 20,
    marginBottom: 6,
    letterSpacing: 1,
  },
  leaderboard: {
    fontSize: 15,
    lineHeight: 1.7,
  },
  entry: {
    color: '#ccc',
  },
  meEntry: {
    color: '#00d2ff',
    fontWeight: 'bold',
  },
}
