const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { generateWalls, safeSpawnPosition, resolveCollisions } = require("./walls");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let players = {};
let leaderboard = {};
let gameTime = 60;
let playerCounter = 0;
let currentWalls = generateWalls();

const INVINCIBLE_DURATION = 2000;
const SLOW_DURATION = 2000;

io.on("connection", (socket) => {
  playerCounter++;
  const playerName = "Player" + playerCounter;
  const spawn = safeSpawnPosition(currentWalls);

  players[socket.id] = {
    x: spawn.x,
    y: spawn.y,
    isIt: Object.keys(players).length === 0,
    invincible: false,
    slowed: false,
    name: playerName,
  };

  socket.emit("yourName", playerName);
  socket.emit("walls", currentWalls);
  io.emit("updatePlayers", players);

  socket.on("move", (data) => {
    if (!players[socket.id]) return;

    // Resolve collisions server-side — client position is authoritative for intent,
    // but server corrects it against walls
    const resolved = resolveCollisions(currentWalls, data.x, data.y);
    players[socket.id].x = resolved.x;
    players[socket.id].y = resolved.y;

    checkTag(socket.id);
    io.emit("updatePlayers", players);
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
    io.emit("updatePlayers", players);
  });
});

function checkTag(moverId) {
  const mover = players[moverId];
  if (!mover || !mover.isIt) return;

  for (let id in players) {
    if (id === moverId) continue;
    const target = players[id];
    if (!target || target.invincible) continue;

    const dx = target.x - mover.x;
    const dy = target.y - mover.y;

    if (Math.sqrt(dx * dx + dy * dy) < 40) {
      mover.isIt = false;
      target.isIt = true;
      mover.invincible = true;
      target.invincible = true;
      target.slowed = true;

      io.to(id).emit("youGotTagged");

      const oldId = moverId;
      setTimeout(() => {
        if (players[oldId]) { players[oldId].invincible = false; io.emit("updatePlayers", players); }
      }, INVINCIBLE_DURATION);

      const newId = id;
      setTimeout(() => {
        if (players[newId]) {
          players[newId].invincible = false;
          players[newId].slowed = false;
          io.emit("updatePlayers", players);
        }
      }, SLOW_DURATION);

      break;
    }
  }
}

setInterval(() => {
  if (gameTime > 0) {
    gameTime--;
    for (let id in players) {
      if (players[id].isIt) leaderboard[id] = (leaderboard[id] || 0) + 1;
    }
    io.emit("gameState", { gameTime, leaderboard });
  } else {
    gameTime = 60;
    leaderboard = {};
    currentWalls = generateWalls();
    io.emit("walls", currentWalls);

    const ids = Object.keys(players);
    ids.forEach((id, index) => {
      const spawn = safeSpawnPosition(currentWalls);
      players[id].x = spawn.x;
      players[id].y = spawn.y;
      players[id].isIt = index === 0;
      players[id].invincible = false;
      players[id].slowed = false;
    });

    io.emit("updatePlayers", players);
    io.emit("gameState", { gameTime, leaderboard });
  }
}, 1000);

server.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});