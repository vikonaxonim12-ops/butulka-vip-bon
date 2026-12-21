const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const rooms = {};

io.on("connection", socket => {
socket.on("joinRoom", ({ room, name }) => {
room = String(room || "").trim().toUpperCase();
name = String(name || "").trim().slice(0, 20);

if (!room || !name) return;

if (!rooms[room]) rooms[room] = [];

if (rooms[room].length >= 12) {
  socket.emit("errorMessage", "Xona to‘la!");
  return;
}

if (rooms[room].some(p => p.id === socket.id)) return;

socket.join(room);
rooms[room].push({ id: socket.id, name });

io.to(room).emit("players", rooms[room]);

});

socket.on("spin", room => {
const players = rooms[room];

if (!players || players.length < 2) {
  socket.emit("errorMessage", "Kamida 2 kishi kerak!");
  return;
}

const winner = players[
  Math.floor(Math.random() * players.length)
];

io.to(room).emit("result", winner.name);

});

socket.on("disconnect", () => {
for (const room in rooms) {
rooms[room] = rooms[room].filter(
p => p.id !== socket.id
);

  io.to(room).emit("players", rooms[room]);

  if (rooms[room].length === 0) {
    delete rooms[room];
  }
}

});
});

app.get("/", (req, res) => {
res.sendFile(__dirname + "/public/index.html");
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
console.log("GULLOSH VIP ishlayapti:", PORT);
});