// ─────────────────────────────────────────────────────────────
//  useFileUpload
//  Wraps uploadService with progress tracking, preview URL
//  generation, and error handling.
//
//  Returns:
//    { upload, uploading, progress, error, reset }
//
//  `upload(file)` → resolves with the backend file object
//                   { filename, originalName, mimetype, size, url }
// ─────────────────────────────────────────────────────────────
import { useCallback, useState } from 'react';
import uploadService from '@/services/uploadService';
import toast from 'react-hot-toast';

export function useFileUpload() {
  const [uploading, setUploading] = useState(false);
  const [progress,  setProgress]  = useState(0);
  const [error,     setError]     = useState(null);

  const reset = useCallback(() => {
    setUploading(false);
    setProgress(0);
    setError(null);
  }, []);

  /**
   * Upload a file and return the server file object.
   * @param {File} file
   * @returns {Promise<{ filename, originalName, mimetype, size, url }>}
   */
  const upload = useCallback(async (file) => {
    if (!file) return null;

    setUploading(true);
    setProgress(0);
    setError(null);

    try {
      const data = await uploadService.uploadFile(file, (pct) => {
        setProgress(pct);
      });
      return data.file;
    } catch (err) {
      const msg = err.message || 'Upload failed';
      setError(msg);
      toast.error(msg);
      throw err;
    } finally {
      setUploading(false);
    }
  }, []);

  return { upload, uploading, progress, error, reset };
}

export default useFileUpload;
