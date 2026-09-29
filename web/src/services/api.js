// ─────────────────────────────────────────────────────────────
//  Axios instance — centralised HTTP client
//
//  • Automatically attaches the JWT from localStorage to every request.
//  • On 401 it clears stored credentials and redirects to /login so the
//    user never gets stuck on a broken session.
//  • All other error shapes are normalised so every service can simply
//    `throw` and callers receive a consistent Error object with `.message`.
// ─────────────────────────────────────────────────────────────
import axios from 'axios';
import { getToken, clearAuthStorage } from '@/utils/storage';

// Always use a relative base URL so every request goes to the same
// host:port the browser used to load the page (localhost, LAN IP, or
// ngrok).  Vite's dev-server proxy then forwards /api  → :5000 and
// /socket.io → :5000 transparently — no matter which URL is used.
const api = axios.create({
  baseURL: '',           // relative — works on localhost, LAN and ngrok
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor — inject Bearer token ────────────────
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response interceptor — normalise errors ──────────────────
api.interceptors.response.use(
  // Success: pass through unchanged
  (response) => response,

  (error) => {
    const status  = error.response?.status;
    const message = error.response?.data?.message || error.message || 'Something went wrong';

    // Session expired or token invalid → force logout
    if (status === 401) {
      clearAuthStorage();
      // Only redirect if we're not already on an auth page
      if (!window.location.pathname.startsWith('/login') &&
          !window.location.pathname.startsWith('/register')) {
        window.location.href = '/login';
      }
    }

    // Return a normalised Error so callers can rely on `err.message`
    const normalised    = new Error(message);
    normalised.status   = status;
    normalised.response = error.response;
    return Promise.reject(normalised);
  },
);

export default api;
