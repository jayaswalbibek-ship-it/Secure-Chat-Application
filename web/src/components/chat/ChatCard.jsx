// ─────────────────────────────────────────────────────────────
//  ChatCard — one row in the chat list
//
//  Props:
//    chat          – chat object (with optional lastMessage)
//    isActive      – highlight when this chat is open
//    unreadCount   – badge count
//    onClick       – selection handler
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { motion } from 'framer-motion';
import { IoPeopleOutline } from 'react-icons/io5';

import Avatar  from '@/components/ui/Avatar';
import Badge   from '@/components/ui/Badge';
import { useAuth }   from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import { useChat }   from '@/context/ChatContext';
import {
  getChatName,
  getChatAvatar,
  formatChatTime,
  truncate,
} from '@/utils/helpers';

export default function ChatCard({ chat, isActive, unreadCount = 0, onClick }) {
  const { user }         = useAuth();
  const { isUserOnline } = useSocket();
  const { typingUsers }  = useChat();

  const name       = getChatName(chat, user?._id);
  const avatarData = getChatAvatar(chat, user?._id);
  const online     = !chat.isGroup && isUserOnline(avatarData.id);
  const isTyping   = (typingUsers[chat._id] || []).length > 0;

  // Last message preview
  const lastMsg = chat.lastMessage;
  let preview = '';
  if (isTyping) {
    const typers = typingUsers[chat._id] || [];
    preview = chat.isGroup
      ? `${typers[0]?.username || 'Someone'} is typing…`
      : 'Typing…';
  } else if (lastMsg) {
    if (lastMsg.type === 'image') preview = '📷 Photo';
    else if (lastMsg.type === 'file') preview = '📎 File';
    else preview = truncate(lastMsg.content || '', 38);
  }

  const timeStr = lastMsg?.createdAt ? formatChatTime(lastMsg.createdAt) : '';

  return (
    <motion.button
      layout
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`
        w-full flex items-center gap-3 px-3 py-3 rounded-xl
        text-left transition-all duration-200 cursor-pointer select-none
        ${isActive
          ? 'bg-primary-50 dark:bg-dark-card'
          : 'hover:bg-gray-50 dark:hover:bg-dark-surface'}
      `}
      aria-current={isActive ? 'true' : undefined}
      aria-label={`Chat with ${name}`}
    >
      {/* Avatar */}
      <div className="relative flex-shrink-0">
        {chat.isGroup ? (
          <div className="w-10 h-10 rounded-full bg-secondary-100 dark:bg-dark-muted flex items-center justify-center">
            <IoPeopleOutline className="text-secondary dark:text-secondary-400" size={18} />
          </div>
        ) : (
          <Avatar
            src={avatarData.url}
            name={avatarData.name}
            userId={avatarData.id}
            size="md"
            online={online}
          />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1 mb-0.5">
          {/* Name */}
          <span className={`
            text-sm truncate
            ${isActive
              ? 'font-semibold text-primary dark:text-primary-300'
              : unreadCount > 0
                ? 'font-semibold text-gray-900 dark:text-dark-text'
                : 'font-medium text-gray-700 dark:text-dark-text'}
          `}>
            {name}
          </span>

          {/* Timestamp */}
          {timeStr && (
            <span className={`
              text-[11px] flex-shrink-0
              ${unreadCount > 0
                ? 'text-primary dark:text-primary-400 font-medium'
                : 'text-gray-400 dark:text-dark-subtle'}
            `}>
              {timeStr}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-1">
          {/* Preview */}
          <span className={`
            text-xs truncate
            ${isTyping
              ? 'text-accent font-medium italic'
              : unreadCount > 0
                ? 'text-gray-600 dark:text-dark-text font-medium'
                : 'text-gray-400 dark:text-dark-subtle'}
          `}>
            {preview || <span className="text-gray-300 dark:text-dark-muted">No messages yet</span>}
          </span>

          {/* Unread badge */}
          {unreadCount > 0 && (
            <span className="flex-shrink-0">
              <Badge count={unreadCount} size="sm" />
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
}
