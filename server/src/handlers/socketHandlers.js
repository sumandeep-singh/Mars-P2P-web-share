const roomManager = require("../utils/roomManager");

/**
 * Handle sender creating a room
 */
function handleCreateRoom(socket, io, { fileInfo }) {
  const roomId = roomManager.createRoom(fileInfo);
  roomManager.setSender(roomId, socket.id);

  socket.join(roomId);
  socket.roomId = roomId;
  socket.role = "sender";

  console.log(`[Room] Created: ${roomId} by ${socket.id}`);
  socket.emit("room-created", { roomId, fileInfo });
}

/**
 * Handle receiver joining a room
 */
function handleJoinRoom(socket, io, { roomId }) {
  const room = roomManager.getRoom(roomId);

  if (!room) {
    socket.emit("error", {
      message: "Room not found. Check the Room ID.",
    });
    console.log(`[Room] Failed to join - room not found: ${roomId}`);
    return;
  }

  if (room.receiver) {
    socket.emit("error", {
      message: "Room is full. Transfer already in progress.",
    });
    console.log(`[Room] Failed to join - room full: ${roomId}`);
    return;
  }

  roomManager.setReceiver(roomId, socket.id);

  socket.join(roomId);
  socket.roomId = roomId;
  socket.role = "receiver";

  console.log(`[Room] Receiver joined: ${socket.id} in room ${roomId}`);

  // Notify receiver about the file
  socket.emit("room-joined", { fileInfo: room.fileInfo, roomId });

  // Notify sender that receiver is ready
  io.to(room.sender).emit("receiver-joined", { receiverId: socket.id });
}

/**
 * Handle WebRTC offer from sender
 */
function handleWebRTCOffer(socket, io, { offer, roomId }) {
  const room = roomManager.getRoom(roomId);
  if (room && room.receiver) {
    io.to(room.receiver).emit("webrtc-offer", { offer });
    console.log(`[WebRTC] Offer forwarded in room: ${roomId}`);
  }
}

/**
 * Handle WebRTC answer from receiver
 */
function handleWebRTCAnswer(socket, io, { answer, roomId }) {
  const room = roomManager.getRoom(roomId);
  if (room && room.sender) {
    io.to(room.sender).emit("webrtc-answer", { answer });
    console.log(`[WebRTC] Answer forwarded in room: ${roomId}`);
  }
}

/**
 * Handle ICE candidates
 */
function handleICECandidate(socket, io, { candidate, roomId }) {
  const room = roomManager.getRoom(roomId);
  if (!room) return;

  const targetId =
    socket.id === room.sender ? room.receiver : room.sender;
  if (targetId) {
    io.to(targetId).emit("ice-candidate", { candidate });
  }
}

/**
 * Handle transfer completion
 */
function handleTransferComplete(socket, io, { roomId }) {
  const room = roomManager.getRoom(roomId);
  if (room) {
    io.to(roomId).emit("transfer-complete");
    console.log(`[Transfer] Complete in room: ${roomId}`);
  }
}

/**
 * Handle peer disconnect
 */
function handleDisconnect(socket, io) {
  console.log(`[-] Disconnected: ${socket.id}`);

  const roomId = socket.roomId;
  if (!roomId) return;

  const room = roomManager.getRoom(roomId);
  if (!room) return;

  if (socket.role === "sender") {
    if (room.receiver) {
      io.to(room.receiver).emit("peer-disconnected", {
        message: "Sender disconnected. Transfer cancelled.",
      });
    }
    roomManager.deleteRoom(roomId);
    console.log(`[Room] Deleted: ${roomId}`);
  } else if (socket.role === "receiver") {
    io.to(room.sender).emit("peer-disconnected", {
      message: "Receiver disconnected.",
    });
    roomManager.setReceiver(roomId, null);
  }
}

module.exports = {
  handleCreateRoom,
  handleJoinRoom,
  handleWebRTCOffer,
  handleWebRTCAnswer,
  handleICECandidate,
  handleTransferComplete,
  handleDisconnect,
};
