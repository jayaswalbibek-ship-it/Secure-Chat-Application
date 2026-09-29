// ─────────────────────────────────────────────────────────────
//  User service
//  Endpoints:
//    GET /api/users           → { success, users[] }
//    GET /api/users/:id       → { success, user }
//    PUT /api/users/me/profile → { success, user }
// ─────────────────────────────────────────────────────────────
import api from './api';

const userService = {
  /**
   * Fetch all users, with optional search term.
   * @param {string} [search] - Fuzzy match against username / email
   * @returns {{ users: object[] }}
   */
  async getUsers(search = '') {
    const params = search ? { search } : {};
    const res = await api.get('/api/users', { params });
    return res.data; // { success, users }
  },

  /**
   * Fetch a single user by MongoDB ObjectId.
   * @param {string} id
   * @returns {{ user: object }}
   */
  async getUserById(id) {
    const res = await api.get(`/api/users/${id}`);
    return res.data; // { success, user }
  },

  /**
   * Update the current user's profile fields.
   * Allowed fields: username, bio, profilePic (URL string from upload).
   * @param {{ username?: string, bio?: string, profilePic?: string }} data
   * @returns {{ user: object }}
   */
  async updateProfile(data) {
    const res = await api.put('/api/users/me/profile', data);
    return res.data; // { success, user }
  },
};

export default userService;
