// ─────────────────────────────────────────────────────────────
//  HomePage — shown in the main column when no chat is selected.
//  Displays a branded welcome card with quick-start actions.
// ─────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { useNavigate }     from 'react-router-dom';
import { motion }          from 'framer-motion';
import {
  IoChatbubblesSharp,
  IoSearchOutline,
  IoAddOutline,
  IoPeopleOutline,
  IoLockClosedOutline,
  IoFlashOutline,
} from 'react-icons/io5';

import { useAuth }   from '@/context/AuthContext';
import { useChat }   from '@/context/ChatContext';
import { useSocket } from '@/context/SocketContext';
import NewChatModal  from '@/components/chat/NewChatModal';
import { pageVariants } from '@/utils/animations';

/** Small feature highlight card */
function FeatureCard({ icon, title, description }) {
  return (
    <div className="flex items-start gap-3 p-4 rounded-2xl bg-gray-50 dark:bg-dark-surface hover:bg-primary-50 dark:hover:bg-dark-card transition-colors duration-200">
      <div className="w-9 h-9 rounded-xl bg-primary-100 dark:bg-dark-muted flex items-center justify-center flex-shrink-0">
        <span className="text-primary dark:text-primary-300 text-lg">{icon}</span>
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">{title}</p>
        <p className="text-xs text-gray-500 dark:text-dark-subtle mt-0.5">{description}</p>
      </div>
    </div>
  );
}

export default function HomePage() {
  const { user }        = useAuth();
  const { chats }       = useChat();
  const { isConnected } = useSocket();
  const navigate        = useNavigate();
  const [newChatOpen, setNewChatOpen] = useState(false);

  return (
    <>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto"
      >
        {/* ── Welcome card ──────────────────────────────────── */}
        <div className="w-full max-w-lg space-y-8">

          {/* Brand mark + greeting */}
          <div className="text-center space-y-4">
            <motion.div
              animate={{ scale: [1, 1.06, 1] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              className="w-20 h-20 mx-auto rounded-3xl bg-gradient-brand flex items-center justify-center shadow-glow"
            >
              <IoChatbubblesSharp className="text-white" size={36} />
            </motion.div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-text">
                Welcome back,{' '}
                <span className="text-gradient">{user?.username}</span> 👋
              </h1>
              <p className="text-sm text-gray-500 dark:text-dark-subtle mt-1">
                {chats.length > 0
                  ? `You have ${chats.length} conversation${chats.length !== 1 ? 's' : ''}. Select one to continue.`
                  : 'Start a conversation — search for someone or create a new chat.'}
              </p>
            </div>

            {/* Connection status */}
            <div className="flex items-center justify-center gap-2">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-accent animate-pulse' : 'bg-gray-300'}`} />
              <span className="text-xs text-gray-400 dark:text-dark-subtle">
                {isConnected ? 'Connected & secure' : 'Connecting…'}
              </span>
            </div>
          </div>

          {/* ── Quick actions ─────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setNewChatOpen(true)}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-primary text-white shadow-soft hover:shadow-soft-lg transition-all duration-200"
            >
              <IoAddOutline size={24} />
              <span className="text-sm font-semibold">New Chat</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setNewChatOpen(true)}
              className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border text-gray-700 dark:text-dark-text hover:border-primary hover:text-primary transition-all duration-200"
            >
              <IoSearchOutline size={24} />
              <span className="text-sm font-semibold">Find People</span>
            </motion.button>
          </div>

          {/* ── Feature highlights ─────────────────────────────── */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-dark-subtle px-1">
              Why SecureChat
            </p>
            <div className="space-y-2">
              <FeatureCard
                icon={<IoLockClosedOutline />}
                title="End-to-End Encrypted"
                description="Your messages are secured with JWT authentication and bcrypt hashing."
              />
              <FeatureCard
                icon={<IoFlashOutline />}
                title="Real-Time Delivery"
                description="Powered by Socket.IO — messages arrive instantly, no polling needed."
              />
              <FeatureCard
                icon={<IoPeopleOutline />}
                title="Group Chats"
                description="Create group conversations with multiple participants in seconds."
              />
            </div>
          </div>

        </div>
      </motion.div>

      {/* New chat modal */}
      <NewChatModal isOpen={newChatOpen} onClose={() => setNewChatOpen(false)} />
    </>
  );
}
