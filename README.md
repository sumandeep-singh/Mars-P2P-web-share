# 🚀 P2P Web Share — Direct Browser-to-Browser File Transfer

**Fast. Secure. Simple.** Transfer files directly between browsers with zero server storage. Built with WebRTC, React, Node.js & Socket.io.

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?logo=node.js)]()
[![React](https://img.shields.io/badge/React-18%2B-blue?logo=react)]()
[![WebRTC](https://img.shields.io/badge/WebRTC-Data%20Channel-orange)]()
[![License](https://img.shields.io/badge/License-MIT-yellow)]()

---

## ✨ Features

- **🔐 No Server Storage** — Files never touch the server. 100% peer-to-peer transfer.
- **⚡ Fast Transfers** — Direct WebRTC data channels. No intermediary delays.
- **📱 Drag & Drop** — Simple, intuitive interface. Just drop your file.
- **🆔 Unique Room IDs** — 6-character IDs for secure sharing between peers.
- **📊 Real-Time Progress** — Live speed (MB/s) and progress percentage.
- **💾 Auto Download** — File auto-downloads when transfer completes.
- **🌐 Browser Compatible** — Works on Chrome, Firefox, Safari, Edge (WebRTC support required).
- **📦 No Installation** — Just open in browser. No plugins or apps needed.
- **🎨 Beautiful UI** — Modern dark mode with smooth animations.
- **⚙️ WebRTC Optimized** — 16KB chunk size with automatic buffering.

---

## 🎯 How It Works

```
1️⃣  Sender drops file
      ↓
2️⃣  Unique Room ID generated (6-char hex)
      ↓
3️⃣  Receiver enters Room ID & joins
      ↓
4️⃣  WebRTC handshake via signaling server
      ↓
5️⃣  File streams peer-to-peer (16KB chunks)
      ↓
6️⃣  Auto-download on completion
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js v16+** — [Download](https://nodejs.org/)
- **Modern Browser** — Chrome, Firefox, Safari, or Edge
- **Two browser tabs/windows** — One for sending, one for receiving

### 1. Clone & Setup

```bash
git clone https://github.com/avnishdeviitr01/p2p-web-share.git
cd p2p-web-share
```

### 2. Start Server

```bash
cd server
npm install
npm run dev
```

Expected output:
```
🚀 Signaling server running on port 3001
```

### 3. Start Client (new terminal)

```bash
cd client
npm install
npm start
```

Expected output:
```
Compiled successfully!
Open http://localhost:3000
```

### 4. Test Transfer

1. Open **two browser tabs**: `http://localhost:3000`
2. **Tab 1** (Sender): Click `📤 Send`, drop a file, copy **Room ID**
3. **Tab 2** (Receiver): Click `📥 Receive`, paste **Room ID**, click **Join**
4. Transfer starts! 🎉

---

## 📁 Project Structure

```
p2p-web-share/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sender.jsx       # File sender component
│   │   │   └── Receiver.jsx     # File receiver component
│   │   ├── hooks/
│   │   │   ├── useSocket.js     # Socket.io connection hook
│   │   │   └── useWebRTC.js     # WebRTC peer management hook
│   │   ├── utils/
│   │   │   ├── constants.js     # Config & constants
│   │   │   └── fileUtils.js     # File utilities
│   │   ├── styles/
│   │   │   └── index.css        # Responsive styling
│   │   ├── App.jsx              # Main component
│   │   └── index.js             # Entry point
│   ├── package.json
│   ├── .env.example
│   └── README.md
├── server/                 # Node.js Signaling Server
│   ├── src/
│   │   ├── handlers/
│   │   │   └── socketHandlers.js  # Socket.io event handlers
│   │   ├── utils/
│   │   │   └── roomManager.js     # Room management
│   │   └── index.js               # Server entry
│   ├── package.json
│   ├── .env.example
│   └── README.md
├── docs/                   # Documentation
│   ├── SETUP.md           # Setup & deployment guide
│   └── ARCHITECTURE.md    # Technical architecture
├── README.md              # This file
└── LICENSE
```

---

## 🛠️ Technology Stack

### Frontend
- **React 18** — UI framework
- **Socket.io Client** — Real-time signaling
- **WebRTC** — Peer-to-peer data transfer
- **Web Crypto API** — File hashing (SHA-256)
- **CSS3** — Modern responsive styling

### Backend
- **Node.js** — JavaScript runtime
- **Express.js** — HTTP server
- **Socket.io** — WebSocket signaling
- **Crypto** — Room ID generation

### Infrastructure
- **WebRTC Data Channels** — Direct P2P connection
- **RTCPeerConnection** — Peer management
- **RTCSessionDescription** — Offer/Answer exchange
- **ICE Candidates** — Network traversal

---

## 📖 Usage Guide

### Sending a File

1. Click **📤 Send** button
2. **Drag & drop** a file into the zone (or click to browse)
3. Click **Create Transfer Room** → Room ID generated
4. **Copy the Room ID** and share with receiver
5. When receiver joins, transfer starts automatically
6. Monitor **real-time progress** with speed & percentage
7. ✅ Transfer complete → Success screen

### Receiving a File

1. Click **📥 Receive** button
2. **Enter Room ID** from sender (6 characters, case-insensitive)
3. Click **Join Room** → Connecting...
4. Wait for sender and file details appear
5. Transfer starts when sender is ready
6. Monitor **real-time progress**
7. ✅ File **auto-downloads** to your Downloads folder

---

## ⚙️ Configuration

### Client Environment (`client/.env`)

```bash
REACT_APP_SERVER_URL=http://localhost:3001
```

For production:
```bash
REACT_APP_SERVER_URL=https://your-signaling-server.com
```

### Server Environment (`server/.env`)

```bash
PORT=3001
NODE_ENV=development
CORS_ORIGIN=*  # Change to specific domain in production
```

For production:
```bash
PORT=3001
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com
```

---

## 🚀 Deployment

### Deploy Server

**Option 1: Railway** (Recommended)
```bash
# Connect GitHub repo to Railway dashboard
# Set environment variables
# Railway auto-deploys on git push
```

**Option 2: Render**
```bash
# Create Web Service from GitHub
# Select Node environment
# Set start command: npm start
```

**Option 3: Heroku**
```bash
heroku login
heroku create your-app-name
git push heroku main
```

### Deploy Client

**Option 1: Vercel** (Recommended)
```bash
npm i -g vercel
cd client
vercel
# Set REACT_APP_SERVER_URL during setup
```

**Option 2: Netlify**
```bash
npm run build
# Drag & drop 'build' folder to Netlify
# Set environment variables in build settings
```

**Production URLs:**
- Server: `https://your-server.com`
- Client: `https://your-client.com`
- Update `REACT_APP_SERVER_URL` in client config

---

## 🔒 Security

| Feature | Details |
|---------|---------|
| **No Server Storage** | Files never stored on server |
| **End-to-End Transfer** | Direct peer-to-peer via WebRTC |
| **Temporary Room IDs** | Random 6-char IDs, expire after 30 min |
| **HTTPS in Production** | Use SSL/TLS certificates |
| **CORS Protected** | Restrict server to your domain |
| **No Authentication Needed** | Room ID is your security |

---

## 📊 Performance

| Metric | Details |
|--------|---------|
| **Chunk Size** | 16 KB (optimized for speed) |
| **Buffer Threshold** | 1 MB (prevents memory overflow) |
| **Speed Calculation** | Every 500ms for accurate MB/s |
| **Timeout** | None for stable connections |
| **Max File Size** | Limited by browser memory (~2GB) |
| **Supported File Types** | All file types |

### Speed Expectations
- **WiFi 5GHz** — 5-50 MB/s
- **WiFi 2.4GHz** — 1-10 MB/s
- **4G/5G Mobile** — 1-20 MB/s
- **Ethernet** — 10-100+ MB/s

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| **Port 3001 already in use** | `PORT=3002 npm start` |
| **Can't connect to server** | Check `REACT_APP_SERVER_URL` in `.env` |
| **Room not found** | Ensure Room ID is 6 characters & not expired |
| **Transfer stalls** | Try smaller file, close other apps, refresh browser |
| **No WebRTC connection** | Check STUN servers, browser console for errors |
| **File not downloading** | Check Downloads folder, browser blocking |

### Debug Mode

**Browser Console:**
```javascript
// Check Socket.io connection
console.log(socket.connected)

// Monitor WebRTC stats
// Open DevTools > Network > WebRTC > check connection state
```

**Server Logs:**
```bash
# Watch for [Room], [WebRTC], [Transfer] logs
# Check health endpoint: curl http://localhost:3001/health
```

---

## 📚 Documentation

- **[SETUP.md](docs/SETUP.md)** — Detailed setup & deployment guide
- **[ARCHITECTURE.md](docs/ARCHITECTURE.md)** — Technical architecture & data flow

---

## 🤝 Contributing

Contributions welcome! Follow these steps:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📝 License

This project is licensed under the MIT License — see [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- WebRTC for peer-to-peer technology
- Socket.io for real-time signaling
- React for component framework
- Community for feedback & contributions

---

## 📧 Support

- **GitHub Issues:** [Report bugs](https://github.com/avnishdeviitr01/p2p-web-share/issues)
- **Discussions:** [Feature requests](https://github.com/avnishdeviitr01/p2p-web-share/discussions)
- **Email:** [avnish@example.com](mailto:avnish@example.com)

---

## 🎯 Roadmap

- [ ] Drag & drop multiple files
- [ ] Resume interrupted transfers
- [ ] Compression support
- [ ] File preview before download
- [ ] Transfer history
- [ ] Batch transfers
- [ ] Mobile app (React Native)
- [ ] Dark/Light theme toggle
- [ ] File encryption (optional)
- [ ] Bandwidth throttling

---

**Made with ❤️ for fast, secure file sharing.**

⭐ If you found this useful, please star the repository!
