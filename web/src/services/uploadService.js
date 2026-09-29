// ─────────────────────────────────────────────────────────────
//  Upload service
//  Endpoint:
//    POST /api/uploads  (multipart/form-data, field name: "file")
//    Response: { success, file: { filename, originalName, mimetype, size, url } }
// ─────────────────────────────────────────────────────────────
import api from './api';
import { isFileTooLarge, getFileCategory } from '@/utils/helpers';
import { MAX_FILE_SIZE, ACCEPTED_FILE_TYPES } from '@/utils/constants';

const uploadService = {
  /**
   * Upload a single file to the backend.
   *
   * Validates size and MIME type on the client before hitting the network.
   * Calls `onProgress(percent: number)` as the upload progresses.
   *
   * @param {File}     file
   * @param {Function} [onProgress]  - callback(0-100)
   * @returns {{ file: { filename, originalName, mimetype, size, url } }}
   */
  async uploadFile(file, onProgress) {
    // ── Client-side validation ────────────────────────────────
    if (isFileTooLarge(file)) {
      throw new Error(
        `File is too large. Maximum allowed size is ${MAX_FILE_SIZE / 1024 / 1024} MB.`,
      );
    }

    if (file.type && !ACCEPTED_FILE_TYPES[file.type]) {
      throw new Error(`File type "${file.type}" is not supported.`);
    }

    // ── Build multipart body ──────────────────────────────────
    const formData = new FormData();
    formData.append('file', file);

    const res = await api.post('/api/uploads', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(pct);
        }
      },
    });

    return res.data; // { success, file }
  },

  /**
   * Derive the message type from a File object's MIME type.
   * Returns 'image' | 'file' (maps backend enum values).
   *
   * @param {File} file
   * @returns {'image' | 'file'}
   */
  getMessageType(file) {
    const category = getFileCategory(file.type);
    return category === 'image' ? 'image' : 'file';
  },
};

export default uploadService;
