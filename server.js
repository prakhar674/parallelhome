const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

/* =========================
   STATIC FILES
========================= */

// Files inside /public
app.use(express.static(path.join(__dirname, "public")));

// Root HTML and JS files
app.use(express.static(__dirname));


/* =========================
   HOME ROUTE
========================= */

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});


/* =========================
   SOCKET.IO
========================= */

io.on("connection", (socket) => {

  console.log("User connected:", socket.id);

  // Create a room
  socket.on("create-room", (roomId) => {
    socket.join(roomId);

    socket.emit("room-created", {
      roomId: roomId
    });

    console.log("Room created:", roomId);
  });


  // Join a room
  socket.on("join-room", (roomId) => {

    const room = io.sockets.adapter.rooms.get(roomId);
    const users = room ? room.size : 0;

    if (users >= 2) {
      socket.emit("room-full");
      return;
    }

    socket.join(roomId);

    socket.to(roomId).emit("user-joined", {
      userId: socket.id
    });

    socket.emit("room-joined", {
      roomId: roomId
    });

    console.log(socket.id, "joined room:", roomId);
  });


  // WebRTC signaling
  socket.on("offer", (data) => {
    socket.to(data.roomId).emit("offer", {
      offer: data.offer,
      sender: socket.id
    });
  });

  socket.on("answer", (data) => {
    socket.to(data.roomId).emit("answer", {
      answer: data.answer,
      sender: socket.id
    });
  });

  socket.on("ice-candidate", (data) => {
    socket.to(data.roomId).emit("ice-candidate", {
      candidate: data.candidate,
      sender: socket.id
    });
  });


  // Chat messages
  socket.on("chat-message", (data) => {
    io.to(data.roomId).emit("chat-message", {
      message: data.message,
      sender: socket.id,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })
    });
  });


  // Canvas updates
  socket.on("canvas-update", (data) => {
    socket.to(data.roomId).emit("canvas-update", data);
  });


  // User disconnect
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });

});


/* =========================
   START SERVER
========================= */

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`FlashRoom running on port ${PORT}`);
});