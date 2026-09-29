// ─────────────────────────────────────────────────────────────
//  MessageList — scrollable message pane
//
//  • Groups messages by date (shows a date divider)
//  • Shows consecutive messages from the same sender without
//    repeating the avatar (only the last bubble in a run gets it)
//  • Auto-scrolls to bottom on new messages
//  • Marks messages as read via socket when the chat is visible
//  • Loads messages from ChatContext (already fetched in ChatPage)
// ─────────────────────────────────────────────────────────────
import React, { useEffect, useRef } from 'react';
import { AnimatePresence }         from 'framer-motion';
import { format, isToday, isYesterday, parseISO } from 'date-fns';

import MessageBubble   from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import { SkeletonMessages }  from '@/components/ui/SkeletonLoader';
import EmptyState            from '@/components/ui/EmptyState';
import { useChat }           from '@/context/ChatContext';
import { useAuth }           from '@/context/AuthContext';
import { useSocket }         from '@/context/SocketContext';
import { useScrollToBottom } from '@/hooks/useScrollToBottom';

// ── Date divider label ────────────────────────────────────────
function dateDividerLabel(dateStr) {
  const d = typeof dateStr === 'string' ? parseISO(dateStr) : new Date(dateStr);
  if (isToday(d))     return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMMM d, yyyy');
}

function DateDivider({ label }) {
  return (
    <div className="flex items-center gap-3 my-4 px-4">
      <div className="flex-1 h-px bg-gray-100 dark:bg-dark-border" />
      <span className="text-[11px] font-medium text-gray-400 dark:text-dark-subtle px-2 bg-surface dark:bg-dark-bg rounded-full">
        {label}
      </span>
      <div className="flex-1 h-px bg-gray-100 dark:bg-dark-border" />
    </div>
  );
}

export default function MessageList({ chatId }) {
  const { user }         = useAuth();
  const { socket }       = useSocket();
  const { messages: allMessages, messagesLoading, typingUsers, activeChat } = useChat();

  const msgs        = allMessages[chatId] || [];
  const typingList  = typingUsers[chatId] || [];
  const isGroupChat = activeChat?.isGroup || false;

  // Auto-scroll sentinel
  const { containerRef, sentinelRef } = useScrollToBottom([msgs.length, typingList.length]);

  // Mark unread messages as read when the list renders
  const markedRef = useRef(new Set());
  useEffect(() => {
    msgs.forEach((msg) => {
      if (
        !markedRef.current.has(msg._id) &&
        msg.sender?._id !== user?._id &&
        !(msg.readBy || []).includes(user?._id)
      ) {
        markedRef.current.add(msg._id);
        socket.markMessageRead(msg._id);
      }
    });
  }, [msgs, user, socket]);

  // ── Group messages by date then by sender runs ───────────────
  const grouped = React.useMemo(() => {
    const result = []; // [{ dateLabel, messages: [{ msg, showAvatar }] }]

    let lastDate   = null;
    let lastGroup  = null;
    let lastSender = null;

    msgs.forEach((msg, idx) => {
      const msgDate = msg.createdAt
        ? format(parseISO(msg.createdAt), 'yyyy-MM-dd')
        : 'unknown';

      if (msgDate !== lastDate) {
        lastDate   = msgDate;
        lastGroup  = { dateLabel: dateDividerLabel(msg.createdAt), messages: [] };
        result.push(lastGroup);
        lastSender = null;
      }

      const isOwn        = msg.sender?._id === user?._id || msg.sender === user?._id;
      const senderId     = msg.sender?._id || msg.sender;
      const nextMsg      = msgs[idx + 1];
      const nextSenderId = nextMsg?.sender?._id || nextMsg?.sender;
      const isLastInRun  = senderId !== nextSenderId;

      lastGroup.messages.push({
        msg,
        showAvatar: !isOwn && isLastInRun,
      });
      lastSender = senderId;
    });

    return result;
  }, [msgs, user]);

  if (messagesLoading && msgs.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto">
        <SkeletonMessages count={8} />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto py-2 scrollbar-none"
    >
      {msgs.length === 0 && !messagesLoading && (
        <EmptyState
          icon="💬"
          title="No messages yet"
          description="Be the first to say something!"
          size="md"
          className="h-full"
        />
      )}

      {/* Date groups */}
      {grouped.map((group, gi) => (
        <div key={gi}>
          <DateDivider label={group.dateLabel} />
          <div className="space-y-1 px-2">
            <AnimatePresence initial={false}>
              {group.messages.map(({ msg, showAvatar }) => (
                <MessageBubble
                  key={msg._id}
                  message={msg}
                  showAvatar={showAvatar}
                  isGroupChat={isGroupChat}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      ))}

      {/* Typing indicator */}
      <TypingIndicator typingUsers={typingList} isGroupChat={isGroupChat} />

      {/* Invisible sentinel for auto-scroll */}
      <div ref={sentinelRef} className="h-2" />
    </div>
  );
}
