import { useState, useRef, useEffect } from "react";
import {
  TRANSFER_STATUS,
  SOCKET_EVENTS,
  ROOM_ID_LENGTH,
  SPEED_CALCULATION_INTERVAL,
} from "../utils/constants";
import { formatBytes, downloadFile } from "../utils/fileUtils";
import { useWebRTC } from "../hooks/useWebRTC";

export default function Receiver({ socket }) {
  const [roomInput, setRoomInput] = useState("");
  const [status, setStatus] = useState(TRANSFER_STATUS.IDLE);
  const [fileInfo, setFileInfo] = useState(null);
  const [progress, setProgress] = useState(0);
  const [received, setReceived] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [error, setError] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState(null);

  const { peerRef, closeConnection } = useWebRTC();
  const chunksRef = useRef([]);
  const receivedBytesRef = useRef(0);
  const fileInfoRef = useRef(null);
  const lastByteRef = useRef(0);
  const lastTimeRef = useRef(0);

  // Socket event listeners
  useEffect(() => {
    if (!socket) return;

    const handleRoomJoined = ({ fileInfo, roomId }) => {
      setFileInfo(fileInfo);
      socket.roomId = roomId;
      setStatus(TRANSFER_STATUS.WAITING);
    };

    const handleWebRTCOffer = async ({ offer }) => {
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:stun1.l.google.com:19302" },
        ],
      });
      peerRef.current = pc;

      pc.onicecandidate = ({ candidate }) => {
        if (candidate) {
          socket.emit(SOCKET_EVENTS.ICE_CANDIDATE, {
            candidate,
            roomId: socket.roomId,
          });
        }
      };

      pc.ondatachannel = ({ channel }) => {
        setupDataChannel(channel);
      };

      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit(SOCKET_EVENTS.WEBRTC_ANSWER, {
        answer,
        roomId: socket.roomId,
      });
    };

    const handleICECandidate = async ({ candidate }) => {
      if (peerRef.current && candidate) {
        try {
          await peerRef.current.addIceCandidate(
            new RTCIceCandidate(candidate)
          );
        } catch (e) {
          console.error("[Receiver] ICE candidate error:", e);
        }
      }
    };

    const handleError = ({ message }) => {
      setError(message);
      setStatus(TRANSFER_STATUS.ERROR);
    };

    const handlePeerDisconnected = ({ message }) => {
      setError(message);
      setStatus(TRANSFER_STATUS.ERROR);
    };

    socket.on(SOCKET_EVENTS.ROOM_JOINED, handleRoomJoined);
    socket.on(SOCKET_EVENTS.WEBRTC_OFFER, handleWebRTCOffer);
    socket.on(SOCKET_EVENTS.ICE_CANDIDATE, handleICECandidate);
    socket.on(SOCKET_EVENTS.ERROR, handleError);
    socket.on(SOCKET_EVENTS.PEER_DISCONNECTED, handlePeerDisconnected);

    return () => {
      socket.off(SOCKET_EVENTS.ROOM_JOINED, handleRoomJoined);
      socket.off(SOCKET_EVENTS.WEBRTC_OFFER, handleWebRTCOffer);
      socket.off(SOCKET_EVENTS.ICE_CANDIDATE, handleICECandidate);
      socket.off(SOCKET_EVENTS.ERROR, handleError);
      socket.off(SOCKET_EVENTS.PEER_DISCONNECTED, handlePeerDisconnected);
    };
  }, [socket, peerRef]);

  const setupDataChannel = (channel) => {
    channel.binaryType = "arraybuffer";

    channel.onmessage = async ({ data }) => {
      if (typeof data === "string") {
        const msg = JSON.parse(data);

        if (msg.type === "meta") {
          fileInfoRef.current = {
            name: msg.name,
            size: msg.size,
            type: msg.fileType,
          };
          setFileInfo({
            name: msg.name,
            size: msg.size,
            type: msg.fileType,
          });
          chunksRef.current = [];
          receivedBytesRef.current = 0;
          lastByteRef.current = 0;
          lastTimeRef.current = Date.now();
          setStatus(TRANSFER_STATUS.TRANSFERRING);
          setProgress(0);
        } else if (msg.type === "done") {
          handleTransferComplete();
        }
        return;
      }

      // Handle binary chunk
      chunksRef.current.push(data);
      receivedBytesRef.current += data.byteLength;

      const total = fileInfoRef.current?.size || 1;
      const pct = Math.min(
        100,
        Math.round((receivedBytesRef.current / total) * 100)
      );
      setProgress(pct);
      setReceived(receivedBytesRef.current);

      // Update speed
      const now = Date.now();
      const elapsed = (now - lastTimeRef.current) / 1000;
      if (elapsed > SPEED_CALCULATION_INTERVAL / 1000) {
        setSpeed(
          (receivedBytesRef.current - lastByteRef.current) / elapsed
        );
        lastByteRef.current = receivedBytesRef.current;
        lastTimeRef.current = now;
      }
    };

    channel.onerror = () => {
      setError("Connection error. Please try again.");
      setStatus(TRANSFER_STATUS.ERROR);
    };
  };

  const handleTransferComplete = () => {
    const totalSize = receivedBytesRef.current;
    const totalBuffer = new Uint8Array(totalSize);
    let offset = 0;

    for (const chunk of chunksRef.current) {
      totalBuffer.set(new Uint8Array(chunk), offset);
      offset += chunk.byteLength;
    }

    const info = fileInfoRef.current;
    const blob = new Blob([totalBuffer.buffer], {
      type: info?.type || "application/octet-stream",
    });
    const url = URL.createObjectURL(blob);
    setDownloadUrl(url);

    // Auto download
    downloadFile(blob, info?.name || "received-file");

    setStatus(TRANSFER_STATUS.DONE);
    setProgress(100);
  };

  const joinRoom = () => {
    const id = roomInput.trim().toUpperCase();
    if (id.length !== ROOM_ID_LENGTH) {
      setError(`Room ID must be ${ROOM_ID_LENGTH} characters.`);
      return;
    }
    setError(null);
    setStatus(TRANSFER_STATUS.JOINING);
    socket.emit(SOCKET_EVENTS.JOIN_ROOM, { roomId: id });
  };

  const reset = () => {
    closeConnection();
    setRoomInput("");
    setStatus(TRANSFER_STATUS.IDLE);
    setFileInfo(null);
    setProgress(0);
    setReceived(0);
    setSpeed(0);
    setError(null);
    setDownloadUrl(null);
    chunksRef.current = [];
    receivedBytesRef.current = 0;
  };

  const statusConfig = {
    [TRANSFER_STATUS.IDLE]: null,
    [TRANSFER_STATUS.JOINING]: {
      label: "Joining room...",
      cls: "transferring",
      pulse: true,
    },
    [TRANSFER_STATUS.WAITING]: {
      label: "Waiting for sender",
      cls: "waiting",
      pulse: true,
    },
    [TRANSFER_STATUS.TRANSFERRING]: {
      label: "Receiving file",
      cls: "transferring",
      pulse: true,
    },
    [TRANSFER_STATUS.DONE]: {
      label: "File received!",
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
      <p className="section-title">Receive a File</p>
      {error && <div className="error-msg">⚠️ {error}</div>}
      {sc && (
        <div className={`status-badge ${sc.cls}`}>
          <div className={`status-dot ${sc.pulse ? "pulse" : ""}`} />
          {sc.label}
        </div>
      )}

      {status === TRANSFER_STATUS.IDLE && (
        <>
          <div className="input-group">
            <label className="input-label">Enter Room ID from sender</label>
            <input
              className="room-input"
              type="text"
              placeholder="ABC123"
              value={roomInput}
              onChange={(e) =>
                setRoomInput(e.target.value.toUpperCase().slice(0, ROOM_ID_LENGTH))
              }
              onKeyDown={(e) => e.key === "Enter" && joinRoom()}
              maxLength={ROOM_ID_LENGTH}
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={joinRoom}
            disabled={roomInput.length !== ROOM_ID_LENGTH}
          >
            Join Room →
          </button>
        </>
      )}

      {fileInfo && status !== TRANSFER_STATUS.DONE && (
        <>
          <hr className="divider" />
          <div className="file-info">
            <span className="file-icon">📁</span>
            <div className="file-details">
              <div className="file-name">{fileInfo.name}</div>
              <div className="file-size mono">{formatBytes(fileInfo.size)}</div>
            </div>
          </div>
        </>
      )}

      {status === TRANSFER_STATUS.TRANSFERRING && (
        <div className="progress-section">
          <div className="progress-header">
            <span className="progress-label">Receiving...</span>
            <span className="progress-pct">{progress}%</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="progress-stats">
            <span className="stat">
              Received: <span>{formatBytes(received)}</span>
            </span>
            <span className="stat">
              Total: <span>{formatBytes(fileInfo?.size || 0)}</span>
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
        <div className="success-screen">
          <div className="success-icon">✅</div>
          <h2>Download Complete!</h2>
          <p>File saved to your downloads folder.</p>
          {downloadUrl && (
            <a
              href={downloadUrl}
              download={fileInfo?.name}
              className="btn btn-primary"
              style={{
                display: "block",
                marginTop: "1rem",
                textDecoration: "none",
                textAlign: "center",
              }}
            >
              Download again
            </a>
          )}
          <button
            className="btn btn-outline"
            onClick={reset}
            style={{ marginTop: "0.5rem" }}
          >
            Receive another file
          </button>
        </div>
      )}

      {status === TRANSFER_STATUS.ERROR && (
        <button className="btn btn-outline" onClick={reset}>
          Try again
        </button>
      )}
    </div>
  );
}
