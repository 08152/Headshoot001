const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: process.env.PORT || 3000 });

// ======================
// 🏛️ ROOMS
// ======================
let rooms = {
  "lobby": [],
  "match1": []
};

let players = {};

// ======================
// 📦 HELPERS
// ======================
function getRoomWithSpace() {

  for (let r in rooms) {
    if (r !== "lobby" && rooms[r].length < 10) return r;
  }

  let newRoom = "match" + Math.floor(Math.random() * 1000);
  rooms[newRoom] = [];
  return newRoom;
}

// ======================
// 📡 BROADCAST ROOM
// ======================
function broadcastRoom(room) {

  let data = JSON.stringify({
    type: "state",
    players,
    room
  });

  wss.clients.forEach(c => {
    if (c.readyState === 1) c.send(data);
  });
}

// ======================
// 🔌 CONNECTION
// ======================
wss.on("connection", (ws) => {

  const id = Math.random().toString(36).substr(2, 9);

  const room = "lobby";

  players[id] = {
    x: 0,
    y: 5,
    z: 0,
    hp: 100,
    room,
    inventory: ["rifle"],
    weapon: "rifle"
  };

  rooms["lobby"].push(id);

  ws.send(JSON.stringify({
    type: "init",
    id,
    players,
    room
  }));

  // ======================
  // 📥 MESSAGES
  // ======================
  ws.on("message", (msg) => {

    const data = JSON.parse(msg);

    let p = players[id];
    if (!p) return;

    // 🚶 MOVE
    if (data.type === "move") {
      Object.assign(p, data.state);
    }

    // 🔫 SHOOT
    if (data.type === "shoot") {
      broadcastRoom(p.room);
    }

    // 🏛️ JOIN MATCH
    if (data.type === "join") {

      let newRoom = getRoomWithSpace();

      p.room = newRoom;
      rooms[newRoom].push(id);
    }

    // 🔫 WEAPON SWITCH
    if (data.type === "weapon") {
      p.weapon = data.weapon;
    }
  });

  // ======================
  // ❌ DISCONNECT
  // ======================
  ws.on("close", () => {
    delete players[id];
  });
});

// ======================
// 🔁 LOOP
// ======================
setInterval(() => {

  for (let id in players) {
    let p = players[id];

    if (!p) continue;
  }

  broadcastRoom();

}, 50);

console.log("🔥 Phase 4 Server running");