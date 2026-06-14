const crypto = require("crypto");

/**
 * Generate unique room ID
 * @returns {string} 6-character hex room ID
 */
function generateRoomId() {
  return crypto.randomBytes(3).toString("hex").toUpperCase();
}

/**
 * Room manager class
 */
class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  /**
   * Create a new room
   */
  createRoom(fileInfo) {
    let roomId = generateRoomId();
    while (this.rooms.has(roomId)) {
      roomId = generateRoomId();
    }

    this.rooms.set(roomId, {
      sender: null,
      receiver: null,
      fileInfo,
      createdAt: Date.now(),
    });

    return roomId;
  }

  /**
   * Get room by ID
   */
  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  /**
   * Update room with sender socket
   */
  setSender(roomId, socketId) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.sender = socketId;
    }
  }

  /**
   * Update room with receiver socket
   */
  setReceiver(roomId, socketId) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.receiver = socketId;
    }
  }

  /**
   * Check if room is full
   */
  isFull(roomId) {
    const room = this.rooms.get(roomId);
    return room && room.sender && room.receiver;
  }

  /**
   * Delete room
   */
  deleteRoom(roomId) {
    this.rooms.delete(roomId);
  }

  /**
   * Get room count (for monitoring)
   */
  getRoomCount() {
    return this.rooms.size;
  }

  /**
   * Clean up inactive rooms (optional)
   */
  cleanupInactiveRooms(inactiveTime = 30 * 60 * 1000) {
    const now = Date.now();
    for (const [roomId, room] of this.rooms.entries()) {
      if (now - room.createdAt > inactiveTime) {
        this.rooms.delete(roomId);
      }
    }
  }
}

module.exports = new RoomManager();
