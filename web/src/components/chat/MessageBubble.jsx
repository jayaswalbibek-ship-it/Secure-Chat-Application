// ─────────────────────────────────────────────────────────────
//  MessageBubble — renders one message in the chat window
//
//  Supports:
//    type = 'text'  → plain text with linkify
//    type = 'image' → inline image with lightbox click
//    type = 'file'  → file attachment card with download link
//
//  Outgoing (own) messages are right-aligned with brand colour.
//  Incoming messages are left-aligned with card style.
//  Read receipts: double-tick (✓✓) when readBy.length > 1.
// ─────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { motion }          from 'framer-motion';
import {
  IoCheckmark,
  IoCheckmarkDone,
  IoDocumentOutline,
  IoDownloadOutline,
  IoImageOutline,
  IoMusicalNoteOutline,
  IoVideocamOutline,
  IoCloseOutline,
} from 'react-icons/io5';

import Avatar from '@/components/ui/Avatar';
import { useAuth } from '@/context/AuthContext';
import {
  formatMessageTime,
  getFileUrl,
  formatFileSize,
  getFileCategory,
  getFilename,
} from '@/utils/helpers';
import { bubbleInVariants, bubbleOutVariants } from '@/utils/animations';

// ── File icon picker ──────────────────────────────────────────
function FileTypeIcon({ mimeType, size = 20 }) {
  const cat = getFileCategory(mimeType || '');
  if (cat === 'image') return <IoImageOutline size={size} />;
  if (cat === 'audio') return <IoMusicalNoteOutline size={size} />;
  if (cat === 'video') return <IoVideocamOutline  size={size} />;
  return <IoDocumentOutline size={size} />;
}

// ── Lightbox for images ───────────────────────────────────────
function ImageLightbox({ src, alt, onClose }) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <button
        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition"
        onClick={onClose}
        aria-label="Close image"
      >
        <IoCloseOutline size={22} />
      </button>
      <img
        src={src}
        alt={alt}
        className="max-w-full max-h-[90vh] rounded-2xl shadow-2xl object-contain"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}

// ── Read receipt icon ─────────────────────────────────────────
function ReadReceipt({ message, isOwn }) {
  if (!isOwn) return null;
  const read = message.readBy?.length > 1;
  return (
    <span className={`text-[11px] ${read ? 'text-accent' : 'text-primary-200'}`}>
      {read ? <IoCheckmarkDone size={14} /> : <IoCheckmark size={14} />}
    </span>
  );
}

export default function MessageBubble({ message, showAvatar = true, isGroupChat = false }) {
  const { user }           = useAuth();
  const [lightbox, setLightbox] = useState(false);

  const isOwn    = message.sender?._id === user?._id ||
                   message.sender      === user?._id;
  const sender   = message.sender;
  const fileUrl  = message.fileUrl ? getFileUrl(message.fileUrl) : '';
  const timeStr  = formatMessageTime(message.createdAt);
  const category = message.type === 'file' || message.type === 'image'
    ? getFileCategory(message.fileUrl?.split('.').pop() || '')
    : 'text';

  return (
    <>
      <motion.div
        variants={isOwn ? bubbleOutVariants : bubbleInVariants}
        initial="initial"
        animate="animate"
        className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'} group`}
      >
        {/* Sender avatar (incoming only, group chats) */}
        {!isOwn && showAvatar ? (
          <Avatar
            src={sender?.profilePic}
            name={sender?.username || '?'}
            userId={sender?._id}
            size="sm"
            className="flex-shrink-0 mb-1"
          />
        ) : (
          !isOwn && <div className="w-8 flex-shrink-0" />
        )}

        {/* Bubble */}
        <div className={`flex flex-col gap-1 max-w-[72%] ${isOwn ? 'items-end' : 'items-start'}`}>
          {/* Sender name — group chat only, incoming */}
          {!isOwn && isGroupChat && showAvatar && (
            <span className="text-[11px] font-semibold text-primary-600 dark:text-primary-400 px-1">
              {sender?.username}
            </span>
          )}

          {/* ── Text message ─────────────────────────────── */}
          {message.type === 'text' && (
            <div className={`px-4 py-2.5 text-sm leading-relaxed break-words ${
              isOwn ? 'bubble-out' : 'bubble-in'
            }`}>
              {message.content}
            </div>
          )}

          {/* ── Image message ─────────────────────────────── */}
          {message.type === 'image' && fileUrl && (
            <div
              className={`overflow-hidden rounded-2xl cursor-pointer ${
                isOwn ? 'rounded-br-sm' : 'rounded-bl-sm'
              } shadow-card`}
              onClick={() => setLightbox(true)}
            >
              <img
                src={fileUrl}
                alt="Image"
                className="max-w-[260px] max-h-[240px] object-cover hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
          )}

          {/* ── File attachment ────────────────────────────── */}
          {message.type === 'file' && fileUrl && (
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className={`
                flex items-center gap-3 px-4 py-3 rounded-2xl
                transition-colors duration-150 no-underline
                ${isOwn
                  ? 'bg-primary-600 hover:bg-primary-700 text-white rounded-br-sm'
                  : 'bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border hover:bg-gray-50 dark:hover:bg-dark-surface text-gray-700 dark:text-dark-text rounded-bl-sm shadow-card'}
              `}
              aria-label={`Download ${getFilename(message.fileUrl)}`}
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                isOwn ? 'bg-white/20' : 'bg-primary-50 dark:bg-dark-muted text-primary dark:text-primary-300'
              }`}>
                <FileTypeIcon mimeType={message.fileUrl} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium truncate max-w-[160px]">
                  {getFilename(message.fileUrl)}
                </p>
                <p className={`text-[11px] ${isOwn ? 'text-white/70' : 'text-gray-400 dark:text-dark-subtle'}`}>
                  Tap to download
                </p>
              </div>
              <IoDownloadOutline size={16} className={isOwn ? 'text-white/70' : 'text-gray-400'} />
            </a>
          )}

          {/* Timestamp + read receipt */}
          <div className={`flex items-center gap-1 px-1 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
            <span className="text-[10px] text-gray-400 dark:text-dark-subtle">{timeStr}</span>
            <ReadReceipt message={message} isOwn={isOwn} />
          </div>
        </div>
      </motion.div>

      {/* Image lightbox */}
      {lightbox && fileUrl && (
        <ImageLightbox
          src={fileUrl}
          alt="Full image"
          onClose={() => setLightbox(false)}
        />
      )}
    </>
  );
}
