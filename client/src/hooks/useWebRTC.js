import { useRef, useCallback } from "react";
import { ICE_SERVERS } from "../utils/constants";

/**
 * Custom hook for managing WebRTC peer connection
 * @returns {Object} Methods for WebRTC operations
 */
export function useWebRTC() {
  const peerRef = useRef(null);
  const channelRef = useRef(null);

  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection({
      iceServers: ICE_SERVERS,
    });
    peerRef.current = pc;
    return pc;
  }, []);

  const createDataChannel = useCallback(() => {
    if (!peerRef.current) return null;
    const channel = peerRef.current.createDataChannel("file-transfer", {
      ordered: true,
    });
    channel.binaryType = "arraybuffer";
    channelRef.current = channel;
    return channel;
  }, []);

  const closeConnection = useCallback(() => {
    if (channelRef.current) {
      channelRef.current.close();
    }
    if (peerRef.current) {
      peerRef.current.close();
    }
    peerRef.current = null;
    channelRef.current = null;
  }, []);

  return {
    peerRef,
    channelRef,
    createPeerConnection,
    createDataChannel,
    closeConnection,
  };
}
