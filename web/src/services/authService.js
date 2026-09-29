// ─────────────────────────────────────────────────────────────
//  Auth service
//  Endpoints:
//    POST /api/auth/register  → { success, token, user }
//    POST /api/auth/login     → { success, token, user }
//    GET  /api/auth/me        → { success, user }
// ─────────────────────────────────────────────────────────────
import api from './api';

const authService = {
  /**
   * Register a new user account.
   * @param {{ username: string, email: string, password: string }} data
   * @returns {{ token: string, user: object }}
   */
  async register({ username, email, password }) {
    const res = await api.post('/api/auth/register', { username, email, password });
    return res.data; // { success, message, token, user }
  },

  /**
   * Log in with email + password.
   * @param {{ email: string, password: string }} data
   * @returns {{ token: string, user: object }}
   */
  async login({ email, password }) {
    const res = await api.post('/api/auth/login', { email, password });
    return res.data; // { success, message, token, user }
  },

  /**
   * Fetch the currently authenticated user from the server.
   * Used on app load to rehydrate auth state from a stored token.
   * @returns {{ user: object }}
   */
  async getMe() {
    const res = await api.get('/api/auth/me');
    return res.data; // { success, user }
  },
};

export default authService;
