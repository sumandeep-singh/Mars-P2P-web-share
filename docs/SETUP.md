# Setup & Development Guide

## Prerequisites

- **Node.js** v16+ ([Download](https://nodejs.org/))
- **npm** (comes with Node.js)
- **Modern browser** with WebRTC support (Chrome, Firefox, Safari, Edge)

## Project Structure

```
p2p-web-share/
├── client/                  # React frontend
│   ├── src/
│   │   ├── components/     # Sender, Receiver components
│   │   ├── hooks/          # useSocket, useWebRTC
│   │   ├── utils/          # constants, fileUtils
│   │   ├── styles/         # CSS files
│   │   └── App.jsx
│   ├── package.json
│   └── .env.example
├── server/                  # Node.js signaling server
│   ├── src/
│   │   ├── handlers/       # Socket event handlers
│   │   ├── utils/          # Room management
│   │   └── index.js
│   ├── package.json
│   └── .env.example
├── docs/                    # Documentation
│   └── ARCHITECTURE.md
└── README.md
```

## Installation & Running Locally

### 1. Clone Repository

```bash
git clone <repo-url>
cd p2p-web-share
```

### 2. Install Server Dependencies

```bash
cd server
npm install
```

### 3. Configure Server Environment

```bash
# Copy example file
cp .env.example .env

# Edit if needed (optional for local development)
# PORT=3001
# NODE_ENV=development
```

### 4. Start Signaling Server

```bash
# Development with auto-reload
npm run dev

# Or production mode
npm start
```

**Expected Output:**
```
🚀 Signaling server running on port 3001
📊 Health check: http://localhost:3001/health
📈 Stats endpoint: http://localhost:3001/stats
```

### 5. Install Client Dependencies

In a **new terminal**:

```bash
cd client
npm install
```

### 6. Configure Client Environment

```bash
# Copy example file
cp .env.example .env

# Default is already http://localhost:3001
# Edit only if server is on different address
```

### 7. Start React App

```bash
npm start
```

**Expected Output:**
```
Compiled successfully!

You can now view p2p-web-share in the browser.

  Local:            http://localhost:3000
  On Your Network:  http://192.168.x.x:3000
```

### 8. Test the Application

1. Open two browser tabs/windows to `http://localhost:3000`
2. **Tab 1:** Click **📤 Send**, drop a file, copy Room ID
3. **Tab 2:** Click **📥 Receive**, paste Room ID, click Join
4. File transfer starts automatically!

## Development

### Server Development

```bash
cd server

# Install dependencies
npm install

# Start with auto-reload (requires nodemon)
npm run dev

# Check server health
curl http://localhost:3001/health

# View stats
curl http://localhost:3001/stats
```

### Client Development

```bash
cd client

# Install dependencies
npm install

# Start dev server with hot reload
npm start

# Build for production
npm run build

# Test the app
npm test
```

### File Structure Explanation

**Client (`client/src/`):**
- `App.jsx` - Main app, mode toggle, Socket.io connection
- `components/Sender.jsx` - Send file UI & logic
- `components/Receiver.jsx` - Receive file UI & logic
- `hooks/useSocket.js` - Socket.io connection hook
- `hooks/useWebRTC.js` - WebRTC peer connection hook
- `utils/constants.js` - Config constants & event names
- `utils/fileUtils.js` - File formatting & download utilities
- `styles/index.css` - Responsive styling

**Server (`server/src/`):**
- `index.js` - Express app, Socket.io setup, routes
- `handlers/socketHandlers.js` - All Socket.io event logic
- `utils/roomManager.js` - Room CRUD operations

## Deployment

### Deploy Server (e.g., Heroku, Railway, Render)

```bash
# Set environment variables on hosting platform
PORT=3001          # Or use platform's default
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com

# Deploy with platform instructions
```

### Deploy Client (e.g., Vercel, Netlify)

```bash
# Set environment variable
REACT_APP_SERVER_URL=https://your-server.com

# Build
npm run build

# Deploy with platform instructions (usually automatic from Git)
```

### Example: Vercel Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from client directory
cd client
vercel

# Follow prompts, set environment variables
```

### Example: Railway Deployment

```bash
# Railway auto-detects Node.js projects
# Set environment variables in Railway dashboard
# Redeploy and Railway handles the rest
```

## Troubleshooting

### Server won't start

```bash
# Check if port 3001 is in use
netstat -ano | findstr :3001  # Windows
lsof -i :3001                  # Mac/Linux

# Use different port
PORT=3002 npm start
```

### Client can't connect to server

```bash
# Check REACT_APP_SERVER_URL in .env
cat client/.env

# Verify server is running
curl http://localhost:3001/health

# Browser console for CORS errors
# Server .env: CORS_ORIGIN should match client domain
```

### File transfer stalls

- Check browser console for errors
- Verify both peers have stable internet
- Try smaller files first
- Check WebRTC stats in browser DevTools

### Room not found error

- Ensure Room ID is exactly 6 characters
- Case doesn't matter (auto-converted to uppercase)
- Room expires after 30 minutes of inactivity
- Create new room if expired

## Performance Tips

1. **Use 4G/5G or fast WiFi** for best speeds
2. **Transfer files <100MB** for better reliability
3. **Don't transfer multiple files simultaneously** (one per browser window)
4. **Keep browser tab focused** during transfer
5. **Use Chrome for best WebRTC support**

## Monitoring & Debugging

### Server Logs

```bash
# Check console output for:
# - [+] Connected: socket ID
# - [Room] Created: room ID
# - [WebRTC] Offer forwarded
# - [-] Disconnected: socket ID
```

### Browser DevTools

1. **Network tab:** Check WebSocket connection
2. **Console:** Check for JS errors
3. **Application tab:** Check Socket.io connection status

### Health Check

```bash
curl http://localhost:3001/health

# Response:
# {
#   "status": "ok",
#   "rooms": 2,
#   "timestamp": "2024-01-15T10:30:00Z"
# }
```
