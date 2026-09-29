// ─────────────────────────────────────────────────────────────
//  ChatListPanel — the second column (320px wide)
//
//  Contains:
//    • Header with user info + New Chat button
//    • Local search/filter of loaded chats
//    • Animated list of ChatCard rows
//    • Loading skeletons & empty state
// ─────────────────────────────────────────────────────────────
import React, { useMemo, useState } from 'react';
import { useNavigate, useParams }   from 'react-router-dom';
import { motion, AnimatePresence }  from 'framer-motion';
import { IoAddOutline, IoRefreshOutline } from 'react-icons/io5';

import ChatCard       from './ChatCard';
import NewChatModal   from './NewChatModal';
import SearchBar      from '@/components/ui/SearchBar';
import Avatar         from '@/components/ui/Avatar';
import Tooltip        from '@/components/ui/Tooltip';
import { SkeletonChatList } from '@/components/ui/SkeletonLoader';
import EmptyState     from '@/components/ui/EmptyState';
import { useAuth }    from '@/context/AuthContext';
import { useChat }    from '@/context/ChatContext';
import { listVariants, listItemVariants } from '@/utils/animations';

export default function ChatListPanel({ onChatSelect }) {
  const { user }                                    = useAuth();
  const { chats, chatsLoading, chatsError,
          fetchChats, setActiveChat,
          unreadCounts, activeChat }                = useChat();
  const navigate                                    = useNavigate();
  const { id: activeChatId }                        = useParams();

  const [search,      setSearch]      = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);

  // Filter chats locally by name / last message content
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return chats;
    return chats.filter((c) => {
      const name = c.name?.toLowerCase() || '';
      const last = c.lastMessage?.content?.toLowerCase() || '';
      // Also check member usernames for direct chats
      const members = (c.members || []).map((m) => m.username?.toLowerCase() || '').join(' ');
      return name.includes(q) || last.includes(q) || members.includes(q);
    });
  }, [chats, search]);

  const handleChatClick = (chat) => {
    setActiveChat(chat);
    navigate(`/chat/${chat._id}`);
    onChatSelect?.();
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-dark-surface">

      {/* ── Header ──────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3 flex-shrink-0">
        <div className="flex items-center gap-2">
          <Avatar
            src={user?.profilePic}
            name={user?.username}
            userId={user?._id}
            size="sm"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800 dark:text-dark-text truncate">
              {user?.username}
            </p>
            <p className="text-xs text-gray-400 dark:text-dark-subtle">Messages</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {/* Refresh */}
          <Tooltip content="Refresh" position="bottom">
            <button
              className="btn-icon"
              onClick={fetchChats}
              aria-label="Refresh chats"
            >
              <IoRefreshOutline size={18} />
            </button>
          </Tooltip>

          {/* New chat */}
          <Tooltip content="New Chat" position="bottom">
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center hover:bg-primary-600 transition-colors shadow-soft-sm"
              onClick={() => setNewChatOpen(true)}
              aria-label="Start new chat"
            >
              <IoAddOutline size={20} />
            </motion.button>
          </Tooltip>
        </div>
      </div>

      {/* ── Search ──────────────────────────────────────────── */}
      <div className="px-4 pb-3 flex-shrink-0">
        <SearchBar
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
          placeholder="Search conversations…"
        />
      </div>

      {/* ── Divider ─────────────────────────────────────────── */}
      <div className="divider mx-4 flex-shrink-0" />

      {/* ── List ────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto px-2 py-2 scrollbar-none">

        {/* Loading */}
        {chatsLoading && chats.length === 0 && (
          <SkeletonChatList count={7} />
        )}

        {/* Error */}
        {chatsError && (
          <div className="flex flex-col items-center justify-center py-8 gap-3">
            <p className="text-sm text-red-400">{chatsError}</p>
            <button onClick={fetchChats} className="btn-secondary text-xs">
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!chatsLoading && !chatsError && filtered.length === 0 && (
          <EmptyState
            icon={search ? '🔍' : '💬'}
            title={search ? 'No chats match your search' : 'No conversations yet'}
            description={search ? 'Try a different search term' : 'Start a new chat to begin messaging'}
            size="sm"
            action={!search ? { label: 'New Chat', onClick: () => setNewChatOpen(true) } : undefined}
          />
        )}

        {/* Chat cards — AnimatePresence for add/remove */}
        <AnimatePresence initial={false}>
          <motion.div
            variants={listVariants}
            initial="initial"
            animate="animate"
            className="space-y-0.5"
          >
            {filtered.map((chat) => (
              <motion.div
                key={chat._id}
                variants={listItemVariants}
                layout
              >
                <ChatCard
                  chat={chat}
                  isActive={chat._id === activeChatId}
                  unreadCount={unreadCounts[chat._id] || 0}
                  onClick={() => handleChatClick(chat)}
                />
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* New chat modal */}
      <NewChatModal
        isOpen={newChatOpen}
        onClose={() => setNewChatOpen(false)}
      />
    </div>
  );
}
