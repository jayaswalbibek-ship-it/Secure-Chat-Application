// ─────────────────────────────────────────────────────────────
//  Application-wide constants
// ─────────────────────────────────────────────────────────────

/** Base URL for the backend REST API */
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/** Key used to persist the JWT in localStorage */
export const TOKEN_KEY = 'sc_token';

/** Key used to persist the logged-in user object in localStorage */
export const USER_KEY = 'sc_user';

/** Key used to persist the colour theme preference */
export const THEME_KEY = 'sc-theme';

// ── Pagination ───────────────────────────────────────────────
export const MESSAGES_PER_PAGE = 40;

// ── Debounce delays (ms) ─────────────────────────────────────
export const SEARCH_DEBOUNCE_MS = 350;
export const TYPING_DEBOUNCE_MS = 1500;

// ── File upload ──────────────────────────────────────────────
/** Maximum file size allowed (10 MB) */
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

/** Accepted MIME types mapped to a friendly label */
export const ACCEPTED_FILE_TYPES = {
  'image/jpeg':      'image',
  'image/png':       'image',
  'image/gif':       'image',
  'image/webp':      'image',
  'video/mp4':       'video',
  'video/webm':      'video',
  'audio/mpeg':      'audio',
  'audio/ogg':       'audio',
  'audio/wav':       'audio',
  'application/pdf': 'document',
  'application/msword': 'document',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'document',
  'application/vnd.ms-excel': 'document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'document',
  'application/zip': 'document',
  'application/x-zip-compressed': 'document',
};

// ── Message types ────────────────────────────────────────────
export const MESSAGE_TYPE = {
  TEXT:  'text',
  IMAGE: 'image',
  FILE:  'file',
};

// ── Socket event names ───────────────────────────────────────
export const SOCKET_EVENTS = {
  // Emitted by client
  JOIN_CHAT:    'join_chat',
  LEAVE_CHAT:   'leave_chat',
  TYPING:       'typing',
  STOP_TYPING:  'stop_typing',
  SEND_MESSAGE: 'send_message',
  MESSAGE_READ: 'message_read',

  // Received from server
  NEW_MESSAGE:  'new_message',
  USER_ONLINE:  'user_online',
  USER_OFFLINE: 'user_offline',
};

// ── Navigation routes ────────────────────────────────────────
export const ROUTES = {
  HOME:     '/',
  LOGIN:    '/login',
  REGISTER: '/register',
  CHAT:     '/chat/:id',
  PROFILE:  '/profile',
  SETTINGS: '/settings',
  NOT_FOUND: '*',
};

// ── Avatar colours (used when no profile picture is set) ─────
export const AVATAR_COLORS = [
  'bg-purple-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-rose-500',
  'bg-amber-500',
  'bg-cyan-500',
  'bg-indigo-500',
  'bg-pink-500',
  'bg-teal-500',
  'bg-orange-500',
];

// ── Toast durations ──────────────────────────────────────────
export const TOAST_DURATION = 3000;
