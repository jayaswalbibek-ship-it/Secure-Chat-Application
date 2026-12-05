// ─────────────────────────────────────────────────────────────
//  General-purpose helper utilities
// ─────────────────────────────────────────────────────────────
import { format, formatDistanceToNow, isToday, isYesterday, parseISO } from 'date-fns';
import { AVATAR_COLORS, MAX_FILE_SIZE } from './constants';

// ── Date / time ───────────────────────────────────────────────

/**
 * Format a message timestamp for display in the chat list.
 * - Today:     "10:35 AM"
 * - Yesterday: "Yesterday"
 * - This year: "Jun 12"
 * - Older:     "12/06/2024"
 */
export function formatChatTime(dateInput) {
  if (!dateInput) return '';
  const date = typeof dateInput === 'string' ? parseISO(dateInput) : new Date(dateInput);

  if (isToday(date))     return format(date, 'hh:mm a');
  if (isYesterday(date)) return 'Yesterday';

  const now = new Date();
  if (date.getFullYear() === now.getFullYear()) return format(date, 'MMM d');

  return format(date, 'dd/MM/yyyy');
}

/**
 * Format a message bubble timestamp — always "hh:mm a".
 */
export function formatMessageTime(dateInput) {
  if (!dateInput) return '';
  const date = typeof dateInput === 'string' ? parseISO(dateInput) : new Date(dateInput);
  return format(date, 'hh:mm a');
}

/**
 * Return a human-readable "time ago" string, e.g. "3 minutes ago".
 */
export function timeAgo(dateInput) {
  if (!dateInput) return '';
  const date = typeof dateInput === 'string' ? parseISO(dateInput) : new Date(dateInput);
  return formatDistanceToNow(date, { addSuffix: true });
}

// ── String utilities ──────────────────────────────────────────

/**
 * Return up to two uppercase initials from a display name.
 * "Alice Johnson" → "AJ", "Bob" → "B"
 */
export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

/**
 * Pick a deterministic Tailwind colour class from AVATAR_COLORS
 * based on a user's _id string so the same user always gets the
 * same colour.
 */
export function getAvatarColor(id = '') {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

/**
 * Capitalise just the first character of a string.
 */
export function capitalize(str = '') {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Truncate a string to `maxLen` characters and append "…".
 */
export function truncate(str = '', maxLen = 40) {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen).trimEnd() + '…';
}

// ── File utilities ────────────────────────────────────────────

/**
 * Build the full URL for a backend-served asset.
 * Handles both absolute URLs and relative paths like "/uploads/foo.jpg".
 */
export function getFileUrl(path = '') {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  // Use a relative URL — Vite dev-server proxies /uploads → backend:5000.
  // In production the reverse proxy or CDN handles the same path.
  return path.startsWith('/') ? path : `/${path}`;
}

/**
 * Convert bytes to a human-readable file size string.
 */
export function formatFileSize(bytes = 0) {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

/**
 * Derive a broad category from a MIME type string.
 * Returns one of: 'image' | 'video' | 'audio' | 'document' | 'unknown'
 */
export function getFileCategory(mimeType = '') {
  if (mimeType.startsWith('image/'))  return 'image';
  if (mimeType.startsWith('video/'))  return 'video';
  if (mimeType.startsWith('audio/'))  return 'audio';
  if (
    mimeType.includes('pdf') ||
    mimeType.includes('word') ||
    mimeType.includes('excel') ||
    mimeType.includes('sheet') ||
    mimeType.includes('zip')
  ) return 'document';
  return 'unknown';
}

/**
 * Check whether a file exceeds the maximum allowed size.
 */
export function isFileTooLarge(file) {
  return file.size > MAX_FILE_SIZE;
}

/**
 * Extract the filename from a full URL or path.
 */
export function getFilename(url = '') {
  return url.split('/').pop() || url;
}

// ── Chat helpers ──────────────────────────────────────────────

/**
 * Given a direct (non-group) chat and the current user's ID,
 * return the other participant's user object.
 */
export function getOtherParticipant(chat, currentUserId) {
  if (!chat?.members) return null;
  return chat.members.find((m) => {
    const memberId = m._id || m;
    return memberId.toString() !== currentUserId?.toString();
  }) || null;
}

/**
 * Derive the display name for a chat.
 * - Group chat: use chat.name
 * - Direct chat: use the other participant's username
 */
export function getChatName(chat, currentUserId) {
  if (!chat) return 'Unknown';
  if (chat.isGroup) return chat.name || 'Group Chat';
  const other = getOtherParticipant(chat, currentUserId);
  return other?.username || 'Unknown';
}

/**
 * Derive the avatar URL / initials data for a chat.
 */
export function getChatAvatar(chat, currentUserId) {
  if (!chat) return { url: '', name: 'U', id: '' };
  if (chat.isGroup) {
    return { url: '', name: chat.name || 'G', id: chat._id };
  }
  const other = getOtherParticipant(chat, currentUserId);
  return {
    url:  other?.profilePic || '',
    name: other?.username   || 'U',
    id:   other?._id        || '',
  };
}

// ── Misc ──────────────────────────────────────────────────────

/**
 * Deep-clone a plain JSON-serialisable object.
 */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Generate a simple random hex colour.  Used for group chat avatars.
 */
export function randomColor() {
  return '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
}

/**
 * Safely parse JSON, returning `fallback` on any error.
 */
export function safeJsonParse(str, fallback = null) {
  try { return JSON.parse(str); }
  catch { return fallback; }
}
