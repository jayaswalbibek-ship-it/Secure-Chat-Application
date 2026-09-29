// ─────────────────────────────────────────────────────────────
//  LocalStorage helpers — typed, try/catch safe
// ─────────────────────────────────────────────────────────────
import { TOKEN_KEY, USER_KEY, THEME_KEY } from './constants';

// ── Token ─────────────────────────────────────────────────────

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY) || null; }
  catch { return null; }
}

export function setToken(token) {
  try { localStorage.setItem(TOKEN_KEY, token); }
  catch { /* storage quota exceeded or private mode */ }
}

export function removeToken() {
  try { localStorage.removeItem(TOKEN_KEY); }
  catch { /* ignore */ }
}

// ── User ──────────────────────────────────────────────────────

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function setStoredUser(user) {
  try { localStorage.setItem(USER_KEY, JSON.stringify(user)); }
  catch { /* ignore */ }
}

export function removeStoredUser() {
  try { localStorage.removeItem(USER_KEY); }
  catch { /* ignore */ }
}

// ── Theme ─────────────────────────────────────────────────────

export function getStoredTheme() {
  try { return localStorage.getItem(THEME_KEY) || 'light'; }
  catch { return 'light'; }
}

export function setStoredTheme(theme) {
  try { localStorage.setItem(THEME_KEY, theme); }
  catch { /* ignore */ }
}

// ── Auth clear-all ────────────────────────────────────────────

/** Remove all auth-related keys at once (used on logout). */
export function clearAuthStorage() {
  removeToken();
  removeStoredUser();
}
