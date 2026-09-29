// ─────────────────────────────────────────────────────────────
//  Chat service
//  Endpoints:
//    GET    /api/chats              → { success, chats[] }
//    POST   /api/chats              → { success, chat, members[] }
//    GET    /api/chats/:id          → { success, chat, members[] }
//    POST   /api/chats/:id/members  → { success, chat, members[] }
//    DELETE /api/chats/:id/members/:userId
// ─────────────────────────────────────────────────────────────
import api from './api';

const chatService = {
  /**
   * Return all chats the current user belongs to.
   * @returns {{ chats: object[] }}
   */
  async getChats() {
    const res = await api.get('/api/chats');
    return res.data; // { success, chats }
  },

  /**
   * Get a single chat with its member list.
   * @param {string} chatId
   * @returns {{ chat: object, members: object[] }}
   */
  async getChat(chatId) {
    const res = await api.get(`/api/chats/${chatId}`);
    return res.data; // { success, chat, members }
  },

  /**
   * Create a new direct (1-on-1) or group chat.
   * For a direct chat pass a single userId in memberIds.
   * For a group chat set isGroup=true and provide a name.
   *
   * @param {{ memberIds: string[], name?: string, isGroup?: boolean }} data
   * @returns {{ chat: object, members: object[] }}
   */
  async createChat({ memberIds, name = '', isGroup = false }) {
    const res = await api.post('/api/chats', { memberIds, name, isGroup });
    return res.data; // { success, chat, members }
  },

  /**
   * Add a user to an existing group chat (admin only).
   * @param {string} chatId
   * @param {string} userId
   * @returns {{ chat: object, members: object[] }}
   */
  async addMember(chatId, userId) {
    const res = await api.post(`/api/chats/${chatId}/members`, { userId });
    return res.data;
  },

  /**
   * Remove a member from a group chat (admin only).
   * @param {string} chatId
   * @param {string} userId
   * @returns {{ chat: object, members: object[] }}
   */
  async removeMember(chatId, userId) {
    const res = await api.delete(`/api/chats/${chatId}/members/${userId}`);
    return res.data;
  },
};

export default chatService;
