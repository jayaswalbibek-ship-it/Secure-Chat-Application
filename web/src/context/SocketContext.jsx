// ─────────────────────────────────────────────────────────────
//  SocketContext
//
//  Manages the Socket.IO lifecycle tied to the auth state.
//  • Connects when the user logs in (token available).
//  • Disconnects when the user logs out.
//  • Tracks which users are currently online.
//
//  Exposes:
//    socket        – the raw socketService singleton
//    isConnected   – boolean
//    onlineUsers   – Set<string>  (user _id strings)
//    isUserOnline(userId) → boolean
// ─────────────────────────────────────────────────────────────
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import socketService from '@/socket/socketService';
import { SOCKET_EVENTS } from '@/utils/constants';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, isAuthenticated } = useAuth();
  const [isConnected, setIsConnected]   = useState(false);
  const [onlineUsers, setOnlineUsers]   = useState(new Set());

  // Keep a stable ref so event handlers don't close over stale state
  const onlineRef = useRef(onlineUsers);
  onlineRef.current = onlineUsers;

  // ── Connect / disconnect with auth state ─────────────────────
  useEffect(() => {
    if (!isAuthenticated || !token) {
      // User logged out — disconnect
      socketService.disconnect();
      setIsConnected(false);
      setOnlineUsers(new Set());
      return;
    }

    // Connect (no-op if already connected)
    socketService.connect(token);

    const socket = socketService.socket;
    if (!socket) return;

    // ── Core connection events ────────────────────────────────
    const onConnect    = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);

    // ── Presence events ───────────────────────────────────────
    const onUserOnline = ({ userId }) => {
      setOnlineUsers((prev) => new Set([...prev, userId.toString()]));
    };

    const onUserOffline = ({ userId }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        next.delete(userId.toString());
        return next;
      });
    };

    socket.on('connect',                    onConnect);
    socket.on('disconnect',                 onDisconnect);
    socket.on(SOCKET_EVENTS.USER_ONLINE,    onUserOnline);
    socket.on(SOCKET_EVENTS.USER_OFFLINE,   onUserOffline);

    // Reflect current connection state immediately
    setIsConnected(socket.connected);

    return () => {
      socket.off('connect',                  onConnect);
      socket.off('disconnect',               onDisconnect);
      socket.off(SOCKET_EVENTS.USER_ONLINE,  onUserOnline);
      socket.off(SOCKET_EVENTS.USER_OFFLINE, onUserOffline);
    };
  }, [isAuthenticated, token]);

  /** Check whether a given user is currently online. */
  const isUserOnline = useCallback(
    (userId) => onlineUsers.has(userId?.toString()),
    [onlineUsers],
  );

  return (
    <SocketContext.Provider
      value={{
        socket: socketService,
        isConnected,
        onlineUsers,
        isUserOnline,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
}

/** Hook — must be used inside <SocketProvider> */
export function useSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error('useSocket must be used within SocketProvider');
  return ctx;
}

export default SocketContext;
