# Quick Reference Guide

## 🚀 Quick Commands

### Local Development

**Terminal 1 - Start Server:**
```bash
cd server
npm install
npm run dev
```

**Terminal 2 - Start Client:**
```bash
cd client
npm install
npm start
```

**Open Browser:**
- Tab 1: http://localhost:3000 (Sender)
- Tab 2: http://localhost:3000 (Receiver)

---

## 📁 Where to Find Things

| Need to... | Location |
|-----------|----------|
| Add a new component | `client/src/components/` |
| Add reusable UI logic | Create hook in `client/src/hooks/` |
| Add file utilities | `client/src/utils/fileUtils.js` |
| Add constants | `client/src/utils/constants.js` |
| Add server event handler | `server/src/handlers/socketHandlers.js` |
| Add server utility | `server/src/utils/roomManager.js` |
| Edit styles | `client/src/styles/index.css` |
| Configure server | `server/.env` |
| Configure client | `client/.env` |

---

## 🔧 Common Tasks

### Send a File (Frontend)

**Location:** `client/src/components/Sender.jsx`

```javascript
// File is read into buffer
const buffer = await selectedFile.arrayBuffer();

// Room is created via Socket.io
socket.emit(SOCKET_EVENTS.CREATE_ROOM, { fileInfo });

// Transfer happens in chunks
const chunk = buffer.slice(offset, end);
channel.send(chunk);
```

### Receive a File (Frontend)

**Location:** `client/src/components/Receiver.jsx`

```javascript
// Join room via room ID
socket.emit(SOCKET_EVENTS.JOIN_ROOM, { roomId });

// Receive chunks and assemble
chunksRef.current.push(data);

// Auto-download on complete
downloadFile(blob, filename);
```

### Create Room (Backend)

**Location:** `server/src/handlers/socketHandlers.js`

```javascript
const roomId = roomManager.createRoom(fileInfo);
roomManager.setSender(roomId, socket.id);
socket.emit("room-created", { roomId });
```

### Join Room (Backend)

**Location:** `server/src/handlers/socketHandlers.js`

```javascript
const room = roomManager.getRoom(roomId);
roomManager.setReceiver(roomId, socket.id);
socket.emit("room-joined", { fileInfo: room.fileInfo });
```

---

## 📊 Key Numbers

- **Room ID Length:** 6 characters
- **Chunk Size:** 16 KB
- **Buffer Threshold:** 1 MB
- **Speed Update:** Every 500ms
- **Room Cleanup:** Every 5 minutes
- **Inactive Timeout:** 30 minutes

---

## 🔌 Socket.io Events

### Client → Server

```javascript
socket.emit("create-room", { fileInfo })
socket.emit("join-room", { roomId })
socket.emit("webrtc-offer", { offer, roomId })
socket.emit("webrtc-answer", { answer, roomId })
socket.emit("ice-candidate", { candidate, roomId })
socket.emit("transfer-complete", { roomId })
```

### Server → Client

```javascript
socket.emit("room-created", { roomId, fileInfo })
socket.emit("room-joined", { fileInfo, roomId })
socket.emit("receiver-joined", { receiverId })
socket.emit("webrtc-offer", { offer })
socket.emit("webrtc-answer", { answer })
socket.emit("ice-candidate", { candidate })
socket.emit("transfer-complete")
socket.emit("error", { message })
socket.emit("peer-disconnected", { message })
```

---

## 🎨 Styling

**Colors (CSS Variables):**
```css
--bg: #0a0a0f              /* Background */
--surface: #111118         /* Card surface */
--accent: #7c6aff          /* Purple accent */
--success: #34d399         /* Green success */
--error: #f87171           /* Red error */
--muted: #6b6b80           /* Gray text */
```

**Key Classes:**
- `.card` - Main container
- `.btn-primary` - Primary button
- `.progress-bar-fill` - Progress bar
- `.status-badge` - Status indicator
- `.error-msg` - Error message

---

## 🐛 Debugging

### Server Logs
```
[+] Connected: socket ID       ← New connection
[Room] Created: room ID        ← Room created
[WebRTC] Offer sent in room    ← WebRTC signaling
[Transfer] Complete in room    ← Transfer done
[-] Disconnected: socket ID    ← Disconnection
```

### Browser Console
```javascript
// Check connection
console.log(socket.connected)  // true/false

// Check peer connection
console.log(peerRef.current)   // RTCPeerConnection

// Check channel state
console.log(channelRef.current.readyState)  // "open"
```

### Endpoints
```bash
curl http://localhost:3001/health
curl http://localhost:3001/stats
```

---

## 📦 File Size Limits

- **Browser Memory:** ~2GB (depends on device)
- **Network:** No server limits
- **Practical:** Test with <100MB files

---

## ✅ Pre-Deployment Checklist

- [ ] Test on 2 browsers (Chrome + Firefox)
- [ ] Test on mobile (4G connection)
- [ ] Test with file >50MB
- [ ] Check error handling
- [ ] Update `.env` for production URLs
- [ ] Test health endpoints
- [ ] Check console for errors
- [ ] Verify CORS settings

---

## 🚀 Deployment Checklist

**Server:**
- [ ] Set `NODE_ENV=production`
- [ ] Update `CORS_ORIGIN` to your domain
- [ ] Use environment variables
- [ ] Set up monitoring
- [ ] Enable HTTPS

**Client:**
- [ ] Set `REACT_APP_SERVER_URL` to production server
- [ ] Run `npm run build`
- [ ] Deploy to CDN/hosting
- [ ] Verify environment variables
- [ ] Test end-to-end

---

## 💡 Pro Tips

1. **Use Query Params for Debug:** Add `?debug=true` to show logs
2. **Test Large Files:** Use chunked uploads locally first
3. **Monitor Bandwidth:** Check Network tab during transfer
4. **Use DevTools:** F12 > Network > WS (WebSocket)
5. **Check Stats:** Hit `/stats` endpoint for monitoring

---

## 📞 Quick Help

| Problem | Solution |
|---------|----------|
| Port in use | `PORT=3002 npm start` |
| Module not found | `npm install` in that folder |
| Can't connect | Check `.env` URLs |
| Slow transfer | Check network bandwidth |
| Stuck transfer | Refresh browser, try smaller file |

---

**Remember: Check the docs/ folder for detailed guides! 📚**
