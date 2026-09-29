// ─────────────────────────────────────────────────────────────
//  TypingIndicator — animated three-dot bubble
//  Shown at the bottom of the message list when someone is typing.
//
//  Props:
//    typingUsers  – User[] currently typing in this chat
//    isGroupChat  – bool, affects the label text
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Avatar from '@/components/ui/Avatar';
import { typingVariants } from '@/utils/animations';

export default function TypingIndicator({ typingUsers = [], isGroupChat = false }) {
  if (typingUsers.length === 0) return null;

  const firstUser = typingUsers[0];
  const label = isGroupChat
    ? typingUsers.length === 1
      ? `${firstUser.username} is typing`
      : `${typingUsers.length} people are typing`
    : null;

  return (
    <AnimatePresence>
      <motion.div
        key="typing"
        variants={typingVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex items-end gap-2 px-4 pb-2"
        aria-live="polite"
        aria-label={label || 'Someone is typing'}
      >
        {/* Avatar of first typer */}
        <Avatar
          src={firstUser?.profilePic}
          name={firstUser?.username || '?'}
          userId={firstUser?._id}
          size="sm"
          className="flex-shrink-0 mb-0.5"
        />

        {/* Bubble with bouncing dots */}
        <div className="flex flex-col items-start gap-1">
          {label && (
            <span className="text-[11px] text-gray-400 dark:text-dark-subtle px-1">
              {label}
            </span>
          )}
          <div className="bubble-in px-4 py-3 flex items-center gap-1.5">
            <span className="typing-dot" style={{ animationDelay: '0s' }} />
            <span className="typing-dot" style={{ animationDelay: '0.2s' }} />
            <span className="typing-dot" style={{ animationDelay: '0.4s' }} />
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
