// ─────────────────────────────────────────────────────────────
//  Socket service — singleton Socket.IO client
//
//  The socket is authenticated via the same JWT used by REST.
//  Usage:
//    socketService.connect(token)
//    socketService.disconnect()
//    socketService.emit(event, data, callback?)
//    socketService.on(event, handler)
//    socketService.off(event, handler)
//    socketService.socket  ← raw io socket (use sparingly)
// ─────────────────────────────────────────────────────────────
import { io } from 'socket.io-client';
import { SOCKET_EVENTS } from '@/utils/constants';

// Connect Socket.IO to the exact origin the browser used to open the app
// (localhost, LAN IP, or ngrok).  Vite's ws proxy forwards /socket.io
// to the backend on :5000 on the server side, so this always works.
const SOCKET_URL = window.location.origin;

class SocketService {
  constructor() {
    /** @type {import('socket.io-client').Socket | null} */
    this.socket = null;
  }

  /** True if the socket currently has an open connection. */
  get isConnected() {
    return this.socket?.connected ?? false;
  }

  /**
   * Open the socket connection with the given JWT.
   * Safe to call multiple times — re-uses an existing open socket.
   * @param {string} token - JWT from localStorage
   */
  connect(token) {
    // Already connected — nothing to do
    if (this.socket?.connected) return;

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports:         ['websocket', 'polling'],
      reconnection:       true,
      reconnectionAttempts: 10,
      reconnectionDelay:  1_000,
      reconnectionDelayMax: 5_000,
      timeout:            10_000,
    });

    // ── Debug logging in development ──────────────────────────
    if (import.meta.env.DEV) {
      this.socket.on('connect',            () => console.log('[Socket] connected', this.socket.id));
      this.socket.on('disconnect',  (reason) => console.log('[Socket] disconnected', reason));
      this.socket.on('connect_error', (err) => console.warn('[Socket] error', err.message));
      this.socket.on('reconnect',    (n)   => console.log('[Socket] reconnected after', n, 'attempts'));
    }
  }

  /**
   * Close the socket and clean up.
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  /**
   * Register an event listener.
   * No-op if the socket is not yet connected.
   * @param {string}   event
   * @param {Function} handler
   */
  on(event, handler) {
    this.socket?.on(event, handler);
  }

  /**
   * Remove an event listener (or all listeners for that event).
   * @param {string}    event
   * @param {Function} [handler]
   */
  off(event, handler) {
    if (handler) {
      this.socket?.off(event, handler);
    } else {
      this.socket?.removeAllListeners(event);
    }
  }

  /**
   * Emit an event with optional data and optional ack callback.
   * @param {string}    event
   * @param {*}        [data]
   * @param {Function} [callback]
   */
  emit(event, data, callback) {
    if (!this.socket?.connected) {
      console.warn(`[Socket] Cannot emit "${event}" — socket not connected`);
      return;
    }
    if (callback) {
      this.socket.emit(event, data, callback);
    } else {
      this.socket.emit(event, data);
    }
  }

  // ── Convenience wrappers for domain events ────────────────

  /** Join a chat room so we receive real-time messages for it. */
  joinChat(chatId, callback) {
    this.emit(SOCKET_EVENTS.JOIN_CHAT, chatId, callback);
  }

  /** Leave a chat room. */
  leaveChat(chatId) {
    this.emit(SOCKET_EVENTS.LEAVE_CHAT, chatId);
  }

  /** Notify others that the current user is typing. */
  startTyping(chatId) {
    this.emit(SOCKET_EVENTS.TYPING, { chatId });
  }

  /** Notify others that the current user stopped typing. */
  stopTyping(chatId) {
    this.emit(SOCKET_EVENTS.STOP_TYPING, { chatId });
  }

  /**
   * Send a message over the socket (preferred over REST for real-time UX).
   * @param {{ chatId, content, type, fileUrl }} payload
   * @param {Function} [callback]
   */
  sendMessage(payload, callback) {
    this.emit(SOCKET_EVENTS.SEND_MESSAGE, payload, callback);
  }

  /**
   * Mark a message as read by the current user.
   * @param {string}   messageId
   * @param {Function} [callback]
   */
  markMessageRead(messageId, callback) {
    this.emit(SOCKET_EVENTS.MESSAGE_READ, { messageId }, callback);
  }
}

// Export a single shared instance across the whole app
const socketService = new SocketService();
export default socketService;
