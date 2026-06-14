// Server configuration
export const SERVER_URL = process.env.REACT_APP_SERVER_URL || "http://localhost:3001";

// WebRTC configuration
export const ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

// Transfer configuration
export const CHUNK_SIZE = 16 * 1024; // 16KB chunks
export const BUFFER_THRESHOLD = 1024 * 1024; // 1MB
export const SPEED_CALCULATION_INTERVAL = 500; // ms
export const ROOM_ID_LENGTH = 6;

// Status constants
export const TRANSFER_STATUS = {
  IDLE: "idle",
  WAITING: "waiting",
  JOINING: "joining",
  CONNECTED: "connected",
  TRANSFERRING: "transferring",
  DONE: "done",
  ERROR: "error",
};

// Socket events
export const SOCKET_EVENTS = {
  CONNECT: "connect",
  DISCONNECT: "disconnect",
  CREATE_ROOM: "create-room",
  ROOM_CREATED: "room-created",
  JOIN_ROOM: "join-room",
  ROOM_JOINED: "room-joined",
  RECEIVER_JOINED: "receiver-joined",
  WEBRTC_OFFER: "webrtc-offer",
  WEBRTC_ANSWER: "webrtc-answer",
  ICE_CANDIDATE: "ice-candidate",
  TRANSFER_COMPLETE: "transfer-complete",
  PEER_DISCONNECTED: "peer-disconnected",
  ERROR: "error",
};
