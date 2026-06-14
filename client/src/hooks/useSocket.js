import { useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { SERVER_URL, SOCKET_EVENTS } from "../utils/constants";

/**
 * Custom hook for managing Socket.io connection
 * @returns {Object} Socket instance and connection state
 */
export function useSocket() {
  const socketRef = useRef(null);
  const connectRef = useRef(null);

  useEffect(() => {
    // Initialize socket connection
    const socket = io(SERVER_URL, { transports: ["websocket"] });
    socketRef.current = socket;

    // Setup global connection handlers
    socket.on(SOCKET_EVENTS.CONNECT, () => {
      console.log("[Socket] Connected to signaling server");
    });

    socket.on(SOCKET_EVENTS.DISCONNECT, () => {
      console.log("[Socket] Disconnected from signaling server");
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return socketRef.current;
}

/**
 * Hook for subscribing to socket events
 * @param {Object} socket - Socket instance
 * @param {string} event - Event name
 * @param {Function} handler - Event handler callback
 */
export function useSocketEvent(socket, event, handler) {
  useEffect(() => {
    if (!socket) return;

    socket.on(event, handler);

    return () => {
      socket.off(event, handler);
    };
  }, [socket, event, handler]);
}
