// ─────────────────────────────────────────────────────────────
//  Message service
//  Endpoints:
//    POST  /api/messages              → { success, message }
//    GET   /api/messages/:chatId      → { success, messages[] }
//    PATCH /api/messages/:id/read     → { success, message }
// ─────────────────────────────────────────────────────────────
import api from './api';

const messageService = {
  /**
   * Send a new message via REST (fallback when socket is unavailable).
   * For real-time delivery the socket `send_message` event is preferred.
   *
   * @param {{
   *   chatId: string,
   *   content?: string,
   *   type?: 'text' | 'image' | 'file',
   *   fileUrl?: string
   * }} data
   * @returns {{ message: object }}
   */
  async sendMessage({ chatId, content = '', type = 'text', fileUrl = '' }) {
    const res = await api.post('/api/messages', { chatId, content, type, fileUrl });
    return res.data; // { success, message }
  },

  /**
   * Fetch paginated messages for a chat.
   * Returns messages in chronological order (oldest → newest).
   *
   * @param {string} chatId
   * @param {{ page?: number, limit?: number }} options
   * @returns {{ messages: object[] }}
   */
  async getMessages(chatId, { page = 1, limit = 40 } = {}) {
    const res = await api.get(`/api/messages/${chatId}`, {
      params: { page, limit },
    });
    return res.data; // { success, messages }
  },

  /**
   * Mark a single message as read by the current user.
   * @param {string} messageId
   * @returns {{ message: object }}
   */
  async markRead(messageId) {
    const res = await api.patch(`/api/messages/${messageId}/read`);
    return res.data; // { success, message }
  },
};

export default messageService;
