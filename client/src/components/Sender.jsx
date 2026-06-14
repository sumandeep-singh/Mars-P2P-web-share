import { useState, useRef, useEffect } from "react";
import {
  CHUNK_SIZE,
  BUFFER_THRESHOLD,
  SPEED_CALCULATION_INTERVAL,
  TRANSFER_STATUS,
  SOCKET_EVENTS,
} from "../utils/constants";
import { formatBytes, getFileIcon, copyToClipboard } from "../utils/fileUtils";
import { useWebRTC } from "../hooks/useWebRTC";

export default function Sender({ socket }) {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [roomId, setRoomId] = useState(null);
  const [status, setStatus] = useState(TRANSFER_STATUS.IDLE);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [transferred, setTransferred] = useState(0);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const { peerRef, channelRef, createPeerConnection, createDataChannel, closeConnection } = useWebRTC();
  const fileBufferRef = useRef(null);
  const fileRef = useRef(null);
  const lastByteRef = useRef(0);
  const lastTimeRef = useRef(0);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    const handleRoomCreated = ({ roomId }) => {
      setRoomId(roomId);
      socket.roomId = roomId;
      setStatus(TRANSFER_STATUS.WAITING);
    };

    const handleReceiverJoined = async () => {
      setStatus(TRANSFER_STATUS.CONNECTED);
      await startWebRTC();
    };

    const handleWebRTCAnswer = async ({ answer }) => {
      if (peerRef.current) {
        await peerRef.current.setRemoteDescription(new RTCSessionDescription(answer));
      }
    };

    const handleICECandidate = async ({ candidate }) => {
      if (peerRef.current && candidate) {
        try {
          await peerRef.current.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (e) {
          console.error("[Sender] ICE candidate error:", e);
        }
      }
    };

    const handlePeerDisconnected = ({ message }) => {
      setError(message);
      setStatus(TRANSFER_STATUS.ERROR);
    };

    socket.on(SOCKET_EVENTS.ROOM_CREATED, handleRoomCreated);
    socket.on(SOCKET_EVENTS.RECEIVER_JOINED, handleReceiverJoined);
    socket.on(SOCKET_EVENTS.WEBRTC_ANSWER, handleWebRTCAnswer);
    socket.on(SOCKET_EVENTS.ICE_CANDIDATE, handleICECandidate);
    socket.on(SOCKET_EVENTS.PEER_DISCONNECTED, handlePeerDisconnected);

    return () => {
      socket.off(SOCKET_EVENTS.ROOM_CREATED, handleRoomCreated);
      socket.off(SOCKET_EVENTS.RECEIVER_JOINED, handleReceiverJoined);
      socket.off(SOCKET_EVENTS.WEBRTC_ANSWER, handleWebRTCAnswer);
      socket.off(SOCKET_EVENTS.ICE_CANDIDATE, handleICECandidate);
      socket.off(SOCKET_EVENTS.PEER_DISCONNECTED, handlePeerDisconnected);
    };
  }, [socket, peerRef]);

  const startWebRTC = async () => {
    const pc = createPeerConnection();

    const channel = createDataChannel();
    channel.onopen = () => {
      setStatus(TRANSFER_STATUS.TRANSFERRING);
      sendFile();
    };

    channel.onerror = () => {
      setError("Data channel error. Please try again.");
      setStatus(TRANSFER_STATUS.ERROR);
    };

    pc.onicecandidate = ({ candidate }) => {
      if (candidate) {
        socket.emit(SOCKET_EVENTS.ICE_CANDIDATE, {
          candidate,
          roomId: socket.roomId,
        });
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit(SOCKET_EVENTS.WEBRTC_OFFER, {
      offer,
      roomId: socket.roomId,
    });
  };

  const sendFile = () => {
    const buffer = fileBufferRef.current;
    const channel = channelRef.current;
    const currentFile = fileRef.current;
    const totalSize = buffer.byteLength;

    lastByteRef.current = 0;
    lastTimeRef.current = Date.now();

    // Send metadata
    const meta = JSON.stringify({
      type: "meta",
      name: currentFile.name,
      size: totalSize,
      fileType: currentFile.type,
    });
    channel.send(meta);

    let offset = 0;

    const sendNext = () => {
      if (offset >= totalSize) {
        channel.send(JSON.stringify({ type: "done" }));
        socket.emit(SOCKET_EVENTS.TRANSFER_COMPLETE, {
          roomId: socket.roomId,
        });
        setStatus(TRANSFER_STATUS.DONE);
        setProgress(100);
        return;
      }

      // Throttle sending if buffer is full
      if (channel.bufferedAmount > BUFFER_THRESHOLD) {
        setTimeout(sendNext, 50);
        return;
      }

      const end = Math.min(offset + CHUNK_SIZE, totalSize);
      const chunk = buffer.slice(offset, end);
      channel.send(chunk);
      offset = end;

      const pct = Math.round((offset / totalSize) * 100);
      setProgress(pct);
      setTransferred(offset);

      // Update speed
      const now = Date.now();
      const elapsed = (now - lastTimeRef.current) / 1000;
      if (elapsed > SPEED_CALCULATION_INTERVAL / 1000) {
        setSpeed((offset - lastByteRef.current) / elapsed);
        lastByteRef.current = offset;
        lastTimeRef.current = now;
      }

      setTimeout(sendNext, 0);
    };

    sendNext();
  };

  const handleFile = async (selectedFile) => {
    setFile(selectedFile);
    fileRef.current = selectedFile;
    setStatus(TRANSFER_STATUS.IDLE);
    setError(null);
    const buffer = await selectedFile.arrayBuffer();
    fileBufferRef.current = buffer;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const createRoom = () => {
    if (!fileRef.current || !socket) return;
    socket.emit(SOCKET_EVENTS.CREATE_ROOM, {
      fileInfo: {
        name: fileRef.current.name,
        size: fileRef.current.size,
        type: fileRef.current.type,
      },
    });
  };

  const handleCopyRoomId = async () => {
    await copyToClipboard(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reset = () => {
    closeConnection();
    setFile(null);
    setRoomId(null);
    setStatus(TRANSFER_STATUS.IDLE);
    setProgress(0);
    setSpeed(0);
    setTransferred(0);
    setError(null);
    fileBufferRef.current = null;
    fileRef.current = null;
  };

  const statusConfig = {
    [TRANSFER_STATUS.IDLE]: null,
    [TRANSFER_STATUS.WAITING]: {
      label: "Waiting for receiver",
      cls: "waiting",
      pulse: true,
    },
    [TRANSFER_STATUS.CONNECTED]: {
      label: "Receiver connected!",
      cls: "connected",
    },
    [TRANSFER_STATUS.TRANSFERRING]: {
      label: "Transferring",
      cls: "transferring",
      pulse: true,
    },
    [TRANSFER_STATUS.DONE]: {
      label: "Transfer complete",
      cls: "connected",
    },
    [TRANSFER_STATUS.ERROR]: {
      label: "Error",
      cls: "error",
    },
  };
  const sc = statusConfig[status];

  return (
    <div className="card">
      <p className="section-title">Send a File</p>
      {error && <div className="error-msg">⚠️ {error}</div>}
      {sc && (
        <div className={`status-badge ${sc.cls}`}>
          <div className={`status-dot ${sc.pulse ? "pulse" : ""}`} />
          {sc.label}
        </div>
      )}

      {!file ? (
        <div
          className={`drop-zone ${dragging ? "dragging" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            type="file"
            onChange={(e) =>
              e.target.files[0] && handleFile(e.target.files[0])
            }
          />
          <div className="drop-icon">📦</div>
          <h3>Drop your file here</h3>
          <p>or click to browse — any file, up to 50MB</p>
        </div>
      ) : (
        <div className="file-info">
          <span className="file-icon">{getFileIcon(file.name)}</span>
          <div className="file-details">
            <div className="file-name">{file.name}</div>
            <div className="file-size">{formatBytes(file.size)}</div>
          </div>
          {status === TRANSFER_STATUS.IDLE && (
            <button className="copy-btn" onClick={reset}>
              ✕
            </button>
          )}
        </div>
      )}

      {roomId && (
        <div className="room-display">
          <div className="room-label">Share this Room ID</div>
          <div className="room-id mono">{roomId}</div>
          <button className="copy-btn" onClick={handleCopyRoomId}>
            {copied ? "✓ Copied!" : "Copy ID"}
          </button>
        </div>
      )}

      {(status === TRANSFER_STATUS.TRANSFERRING ||
        status === TRANSFER_STATUS.DONE) && (
        <div className="progress-section">
          <div className="progress-header">
            <span className="progress-label">
              {status === TRANSFER_STATUS.DONE ? "Complete!" : "Sending..."}
            </span>
            <span className="progress-pct">{progress}%</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="progress-stats">
            <span className="stat">
              Sent: <span>{formatBytes(transferred)}</span>
            </span>
            <span className="stat">
              Total: <span>{formatBytes(file?.size || 0)}</span>
            </span>
            {speed > 0 && (
              <span className="stat">
                Speed: <span>{formatBytes(speed)}/s</span>
              </span>
            )}
          </div>
        </div>
      )}

      {status === TRANSFER_STATUS.DONE && (
        <div className="success-screen" style={{ marginTop: "1rem" }}>
          <div className="success-icon">✅</div>
          <h2>File Sent!</h2>
          <p>Transfer complete.</p>
          <button
            className="btn btn-outline"
            onClick={reset}
            style={{ marginTop: "1rem" }}
          >
            Send another file
          </button>
        </div>
      )}

      {file && status === TRANSFER_STATUS.IDLE && (
        <button className="btn btn-primary" onClick={createRoom}>
          Create Transfer Room →
        </button>
      )}
      {status === TRANSFER_STATUS.ERROR && (
        <button className="btn btn-outline" onClick={reset}>
          Start over
        </button>
      )}
    </div>
  );
}
