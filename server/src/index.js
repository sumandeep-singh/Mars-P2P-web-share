const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const socketHandlers = require("./handlers/socketHandlers");
const roomManager = require("./utils/roomManager");

// Configuration
const PORT = process.env.PORT || 3001;
const NODE_ENV = process.env.NODE_ENV || "development";

// Express setup
const app = express();
app.use(cors());
app.use(express.json());

// HTTP server
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Routes
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    rooms: roomManager.getRoomCount(),
    timestamp: new Date().toISOString(),
  });
});

app.get("/stats", (req, res) => {
  res.json({
    status: "ok",
    activeRooms: roomManager.getRoomCount(),
    uptime: process.uptime(),
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// Socket.io connection handler
io.on("connection", (socket) => {
  console.log(`[+] Connected: ${socket.id}`);

  // Handle all socket events
  socket.on("create-room", (data) =>
    socketHandlers.handleCreateRoom(socket, io, data)
  );
  socket.on("join-room", (data) =>
    socketHandlers.handleJoinRoom(socket, io, data)
  );
  socket.on("webrtc-offer", (data) =>
    socketHandlers.handleWebRTCOffer(socket, io, data)
  );
  socket.on("webrtc-answer", (data) =>
    socketHandlers.handleWebRTCAnswer(socket, io, data)
  );
  socket.on("ice-candidate", (data) =>
    socketHandlers.handleICECandidate(socket, io, data)
  );
  socket.on("transfer-complete", (data) =>
    socketHandlers.handleTransferComplete(socket, io, data)
  );
  socket.on("disconnect", () =>
    socketHandlers.handleDisconnect(socket, io)
  );
});

// Cleanup inactive rooms every 5 minutes
setInterval(() => {
  roomManager.cleanupInactiveRooms();
  console.log(`[Cleanup] Inactive rooms cleaned. Active: ${roomManager.getRoomCount()}`);
}, 5 * 60 * 1000);

// Server startup
server.listen(PORT, () => {
  console.log(`🚀 Signaling server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`📈 Stats endpoint: http://localhost:${PORT}/stats`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("[Server] SIGTERM received, shutting down gracefully...");
  server.close(() => {
    console.log("[Server] Shutdown complete");
    process.exit(0);
  });
});
