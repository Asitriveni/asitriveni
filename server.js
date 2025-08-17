const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET","POST"] }
});

// ✅ Serve all static files (index.html, client.js, style.css)
app.use(express.static(__dirname));

// Socket.IO logic
io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.on("joinRoom", ({ username, room }) => {
    socket.join(room);
    socket.username = username;
    socket.room = room;

    console.log(`${username} (${socket.id}) joined ${room}`);

    const usersInRoom = Array.from(io.sockets.adapter.rooms.get(room) || []).map(
      id => io.sockets.sockets.get(id).username
    );
    io.to(room).emit("roomUsers", usersInRoom);

    socket.emit("message", { sender: "System", text: `Welcome to ${room}`, time: Date.now() });
    socket.to(room).emit("message", { sender: "System", text: `${username} has joined the chat`, time: Date.now() });
  });

  socket.on("chatMessage", (text) => {
    if (!socket.room || !socket.username) return;
    io.to(socket.room).emit("message", { sender: socket.username, text, time: Date.now() });
  });

  socket.on("typing", (isTyping) => {
    if (!socket.room || !socket.username) return;
    socket.to(socket.room).emit("typing", { username: socket.username, isTyping });
  });

  socket.on("disconnect", () => {
    console.log("A user disconnected:", socket.id);
    if (socket.room && socket.username) {
      const usersInRoom = Array.from(io.sockets.adapter.rooms.get(socket.room) || []).map(
        id => io.sockets.sockets.get(id).username
      );
      io.to(socket.room).emit("roomUsers", usersInRoom);
      io.to(socket.room).emit("message", { sender: "System", text: `${socket.username} has left the chat`, time: Date.now() });
    }
  });
});

server.listen(5002, () => {
  console.log("Server running on http://localhost:5002");
});
