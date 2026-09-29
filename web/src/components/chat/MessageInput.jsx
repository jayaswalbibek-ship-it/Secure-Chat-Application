// ─────────────────────────────────────────────────────────────
//  MessageInput — the composer bar at the bottom of the chat
//
//  Features:
//    • Textarea that auto-grows (max 6 rows)
//    • Enter to send, Shift+Enter for newline
//    • Emoji picker (emoji-picker-react)
//    • File/image attachment with drag-and-drop
//    • Upload progress bar
//    • Typing indicator socket events via useTyping hook
// ─────────────────────────────────────────────────────────────
import React, { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion }              from 'framer-motion';
import EmojiPicker                              from 'emoji-picker-react';
import toast                                    from 'react-hot-toast';
import {
  IoSendSharp,
  IoHappyOutline,
  IoAttachOutline,
  IoCloseOutline,
  IoImageOutline,
  IoDocumentOutline,
} from 'react-icons/io5';

import { Spinner }       from '@/components/ui/Loader';
import Tooltip           from '@/components/ui/Tooltip';
import { useChat }       from '@/context/ChatContext';
import { useTyping }     from '@/hooks/useTyping';
import { useFileUpload } from '@/hooks/useFileUpload';
import { useClickOutside } from '@/hooks/useClickOutside';
import { dropdownVariants } from '@/utils/animations';
import uploadService     from '@/services/uploadService';
import { getFileCategory, getFilename } from '@/utils/helpers';
import { MAX_FILE_SIZE }  from '@/utils/constants';

// ── Upload preview chip ───────────────────────────────────────
function UploadPreview({ file, fileObj, progress, onRemove }) {
  const isImage = file?.type?.startsWith('image/');
  const previewUrl = fileObj ? URL.createObjectURL(fileObj) : null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="relative flex items-center gap-2 px-3 py-2 bg-primary-50 dark:bg-dark-card rounded-xl border border-primary-100 dark:border-dark-border"
    >
      {/* Thumbnail or icon */}
      {isImage && previewUrl ? (
        <img
          src={previewUrl}
          alt="preview"
          className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
        />
      ) : (
        <IoDocumentOutline className="text-primary" size={20} />
      )}

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-gray-700 dark:text-dark-text truncate max-w-[140px]">
          {fileObj?.name}
        </p>
        {progress < 100 && (
          <div className="h-1 mt-1 rounded-full bg-gray-200 dark:bg-dark-muted overflow-hidden w-full">
            <div
              className="h-full bg-primary rounded-full transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
        {progress === 100 && (
          <p className="text-[10px] text-accent">Ready to send</p>
        )}
      </div>

      <button
        onClick={onRemove}
        className="flex-shrink-0 w-5 h-5 rounded-full bg-gray-200 dark:bg-dark-muted flex items-center justify-center hover:bg-red-100 hover:text-red-500 transition-colors"
        aria-label="Remove attachment"
      >
        <IoCloseOutline size={12} />
      </button>
    </motion.div>
  );
}

export default function MessageInput({ chatId }) {
  const { sendMessage }        = useChat();
  const { onType, onBlur }     = useTyping(chatId);
  const { upload, uploading, progress, reset: resetUpload } = useFileUpload();

  const [text,        setText]        = useState('');
  const [sending,     setSending]     = useState(false);
  const [showEmoji,   setShowEmoji]   = useState(false);
  const [pendingFile, setPendingFile] = useState(null); // { file: File, url: string, type: 'image'|'file' }
  const [isDragging,  setIsDragging]  = useState(false);

  const textareaRef  = useRef(null);
  const fileInputRef = useRef(null);
  const emojiRef     = useRef(null);

  useClickOutside(emojiRef, () => setShowEmoji(false), showEmoji);

  // ── Auto-resize textarea ─────────────────────────────────────
  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 140) + 'px';
  }, []);

  const handleTextChange = (e) => {
    setText(e.target.value);
    resizeTextarea();
    onType();
  };

  // ── Emoji picker ──────────────────────────────────────────────
  const handleEmojiClick = (emojiData) => {
    const emoji = emojiData.emoji;
    const el    = textareaRef.current;
    if (el) {
      const start = el.selectionStart;
      const end   = el.selectionEnd;
      const next  = text.slice(0, start) + emoji + text.slice(end);
      setText(next);
      // Restore cursor after the inserted emoji
      requestAnimationFrame(() => {
        el.setSelectionRange(start + emoji.length, start + emoji.length);
        el.focus();
      });
    } else {
      setText((t) => t + emoji);
    }
    resizeTextarea();
  };

  // ── File handling ─────────────────────────────────────────────
  const handleFile = useCallback(async (file) => {
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      toast.error(`File too large (max ${MAX_FILE_SIZE / 1024 / 1024} MB)`);
      return;
    }
    const msgType = uploadService.getMessageType(file);
    // Start upload immediately; store result for send
    try {
      const uploaded = await upload(file);
      setPendingFile({ file, url: uploaded.url, type: msgType });
    } catch {
      // error already toasted by useFileUpload
    }
  }, [upload]);

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const removePendingFile = () => {
    setPendingFile(null);
    resetUpload();
  };

  // ── Drag & drop ───────────────────────────────────────────────
  const onDragOver  = (e) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = ()  => setIsDragging(false);
  const onDrop      = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  // ── Send ──────────────────────────────────────────────────────
  const handleSend = useCallback(async () => {
    const hasText = text.trim().length > 0;
    const hasFile = !!pendingFile;

    if (!hasText && !hasFile) return;
    if (uploading) { toast.error('Please wait for the upload to finish'); return; }
    if (!chatId)   return;

    onBlur();

    // Snapshot values and clear UI immediately (optimistic)
    const textToSend = text.trim();
    const fileToSend = pendingFile;

    if (hasText) {
      setText('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
    }
    if (hasFile) {
      setPendingFile(null);
      resetUpload();
    }

    setSending(true);
    try {
      if (fileToSend) {
        await sendMessage({
          chatId,
          content:  fileToSend.file.name,
          type:     fileToSend.type,
          fileUrl:  fileToSend.url,
        });
      }

      if (textToSend) {
        await sendMessage({ chatId, content: textToSend, type: 'text' });
      }
    } catch (err) {
      toast.error(err.message || 'Failed to send message');
      // Restore text if send failed
      if (textToSend) setText(textToSend);
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  }, [text, pendingFile, uploading, chatId, sendMessage, onBlur, resetUpload]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = (text.trim().length > 0 || !!pendingFile) && !uploading && !sending;

  return (
    <div
      className={`
        flex-shrink-0 px-4 py-3
        bg-white dark:bg-dark-surface
        border-t border-gray-100 dark:border-dark-border
        transition-all duration-200
        ${isDragging ? 'ring-2 ring-primary ring-inset bg-primary-50 dark:bg-dark-card' : ''}
      `}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {/* Drag overlay hint */}
      {isDragging && (
        <div className="absolute inset-4 border-2 border-dashed border-primary rounded-2xl flex items-center justify-center pointer-events-none z-10">
          <p className="text-primary font-medium text-sm">Drop file to attach</p>
        </div>
      )}

      {/* Pending file preview */}
      <AnimatePresence>
        {pendingFile && (
          <div className="mb-2">
            <UploadPreview
              file={pendingFile}
              fileObj={pendingFile.file}
              progress={progress}
              onRemove={removePendingFile}
            />
          </div>
        )}
      </AnimatePresence>

      <div className="flex items-end gap-2">
        {/* ── Left action buttons ──────────────────────────── */}
        <div className="flex items-center gap-1 pb-1">
          {/* Emoji */}
          <div ref={emojiRef} className="relative">
            <Tooltip content="Emoji" position="top">
              <button
                className={`btn-icon ${showEmoji ? 'text-primary bg-primary-50 dark:bg-dark-card' : ''}`}
                onClick={() => setShowEmoji((v) => !v)}
                aria-label="Open emoji picker"
                type="button"
              >
                <IoHappyOutline size={21} />
              </button>
            </Tooltip>

            <AnimatePresence>
              {showEmoji && (
                <motion.div
                  variants={dropdownVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="absolute bottom-12 left-0 z-60 shadow-soft-xl rounded-2xl overflow-hidden"
                >
                  <EmojiPicker
                    onEmojiClick={handleEmojiClick}
                    theme="auto"
                    height={380}
                    width={320}
                    searchPlaceHolder="Search emoji…"
                    previewConfig={{ showPreview: false }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Attach file */}
          <Tooltip content="Attach file" position="top">
            <button
              className="btn-icon"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach file"
              type="button"
            >
              <IoAttachOutline size={21} />
            </button>
          </Tooltip>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileInput}
            aria-label="File attachment"
          />
        </div>

        {/* ── Textarea ─────────────────────────────────────── */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            onBlur={onBlur}
            placeholder="Type a message…"
            rows={1}
            className="
              w-full resize-none
              bg-gray-50 dark:bg-dark-surface
              border border-gray-200 dark:border-dark-border
              rounded-2xl px-4 py-2.5 text-sm
              text-gray-800 dark:text-dark-text
              placeholder-gray-400 dark:placeholder-dark-subtle
              focus:border-primary focus:ring-2 focus:ring-primary/20
              dark:focus:border-primary-400
              transition-all duration-200 outline-none
              leading-relaxed
            "
            style={{ minHeight: '42px', maxHeight: '140px' }}
            aria-label="Message input"
          />
        </div>

        {/* ── Send button ──────────────────────────────────── */}
        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={handleSend}
          disabled={!canSend}
          aria-label="Send message"
          type="button"
          className={`
            w-11 h-11 rounded-2xl flex items-center justify-center
            flex-shrink-0 transition-all duration-200
            ${canSend
              ? 'bg-primary text-white shadow-soft hover:bg-primary-600 hover:shadow-soft-lg'
              : 'bg-gray-100 dark:bg-dark-card text-gray-300 dark:text-dark-muted cursor-not-allowed'}
          `}
        >
          {sending ? <Spinner size="xs" /> : <IoSendSharp size={18} />}
        </motion.button>
      </div>
    </div>
  );
}
