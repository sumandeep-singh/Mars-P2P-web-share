# P2P Web Share — Architecture & Technical Docs

## System Architecture

### High-Level Overview

```
┌─────────────────────┐
│   Browser 1         │
│  (Sender/React)     │
└──────────┬──────────┘
           │
           │ WebRTC Data Channel
           │ (Direct P2P Connection)
           │
┌──────────┴──────────┐
│   Browser 2         │
│ (Receiver/React)    │
└─────────────────────┘
           ▲
           │ Socket.io
           │ (Signaling)
           │
┌──────────┴──────────┐
│   Signaling Server  │
│ (Node.js/Express)   │
└─────────────────────┘
```

## Component Details

### Frontend (React)

**Folder Structure:**
```
client/
├── src/
│   ├── components/      # React components
│   │   ├── Sender.jsx   # File sender UI
│   │   └── Receiver.jsx # File receiver UI
│   ├── hooks/           # Custom React hooks
│   │   ├── useSocket.js     # Socket.io connection
│   │   └── useWebRTC.js     # WebRTC peer management
│   ├── utils/           # Utility functions
│   │   ├── constants.js # Constants & config
│   │   └── fileUtils.js # File handling utilities
│   ├── styles/          # CSS styles
│   │   └── index.css    # Main stylesheet
│   ├── App.jsx          # Main app component
│   └── index.js         # Entry point
└── package.json
```

**Key Technologies:**
- React 18+ for UI
- Socket.io for real-time signaling
- WebRTC Data Channels for peer-to-peer transfer
- Web Crypto API for file hashing (SHA-256)

### Backend (Node.js)

**Folder Structure:**
```
server/
├── src/
│   ├── handlers/        # Socket event handlers
│   │   └── socketHandlers.js
│   ├── utils/           # Utility modules
│   │   └── roomManager.js
│   └── index.js         # Server entry point
└── package.json
```

**Key Technologies:**
- Express.js for HTTP routes
- Socket.io for WebSocket signaling
- Node.js native crypto for room ID generation

## Data Flow

### Transfer Flow

1. **Room Creation (Sender)**
   - Sender selects file → React reads it into buffer
   - Sender emits `create-room` event with file metadata
   - Server generates unique 6-char room ID
   - Server emits `room-created` with room ID

2. **Join Room (Receiver)**
   - Receiver enters room ID
   - Emits `join-room` event
   - Server validates room exists and not full
   - Server emits `room-joined` to receiver with file info

3. **WebRTC Handshake**
   - Sender creates RTCPeerConnection + DataChannel
   - Sender creates offer → emits `webrtc-offer`
   - Server forwards offer to receiver
   - Receiver creates answer → emits `webrtc-answer`
   - Server forwards answer to sender
   - Both sides exchange ICE candidates via `ice-candidate` events

4. **File Transfer**
   - Sender sends file metadata (name, size, type)
   - File split into 16KB chunks
   - Each chunk sent via WebRTC data channel
   - Receiver assembles chunks in memory
   - Speed & progress calculated in real-time

5. **Completion**
   - Sender emits completion message
   - Receiver assembles file → creates blob
   - Auto-download triggered
   - Room cleaned up on server

## Key Features

### Security
- No files stored on server
- Direct peer-to-peer transfer
- Room IDs are temporary & random (6-char hex)
- CORS protection on server

### Performance
- 16KB chunk size optimized for bandwidth
- Buffering mechanism prevents memory overflow
- Speed calculation every 500ms
- Real-time progress updates

### Reliability
- Ordered data transfer (via DataChannel `ordered: true`)
- Binary type handling (`arraybuffer`)
- Connection state management
- Graceful error handling & user feedback

### Scalability
- Stateless signaling server
- Room cleanup (removes inactive rooms after 30 min)
- Health check & stats endpoints
- No file caching/storage required
