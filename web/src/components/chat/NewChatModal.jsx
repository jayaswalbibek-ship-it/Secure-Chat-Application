// ─────────────────────────────────────────────────────────────
//  NewChatModal
//  Lets the user search for other users and start a direct chat,
//  or toggle to group-chat mode to create a named group.
// ─────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { useNavigate }     from 'react-router-dom';
import { motion }          from 'framer-motion';
import toast               from 'react-hot-toast';
import {
  IoPersonAddOutline,
  IoPeopleOutline,
  IoCloseOutline,
  IoCheckmark,
} from 'react-icons/io5';

import Modal      from '@/components/ui/Modal';
import SearchBar  from '@/components/ui/SearchBar';
import Avatar     from '@/components/ui/Avatar';
import { Spinner } from '@/components/ui/Loader';
import { useChat }       from '@/context/ChatContext';
import { useUserSearch } from '@/hooks/useUserSearch';
import { useSocket }     from '@/context/SocketContext';

export default function NewChatModal({ isOpen, onClose }) {
  const { createChat }   = useChat();
  const { isUserOnline } = useSocket();
  const navigate         = useNavigate();

  const [mode,         setMode]         = useState('direct'); // 'direct' | 'group'
  const [groupName,    setGroupName]    = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [creating,     setCreating]     = useState(false);

  const { query, setQuery, results, loading, clearSearch } = useUserSearch();

  const toggleUser = (user) => {
    setSelectedUsers((prev) =>
      prev.some((u) => u._id === user._id)
        ? prev.filter((u) => u._id !== user._id)
        : [...prev, user],
    );
  };

  const handleCreate = async () => {
    if (selectedUsers.length === 0) {
      toast.error('Select at least one person');
      return;
    }
    if (mode === 'group' && !groupName.trim()) {
      toast.error('Enter a group name');
      return;
    }

    setCreating(true);
    try {
      const data = await createChat({
        memberIds: selectedUsers.map((u) => u._id),
        name:      mode === 'group' ? groupName.trim() : '',
        isGroup:   mode === 'group',
      });
      onClose();
      navigate(`/chat/${data.chat._id}`);
      toast.success(mode === 'group' ? 'Group created!' : 'Chat started!');
    } catch (err) {
      toast.error(err.message || 'Could not create chat');
    } finally {
      setCreating(false);
    }
  };

  const handleClose = () => {
    setMode('direct');
    setGroupName('');
    setSelectedUsers([]);
    clearSearch();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="New Conversation"
      size="md"
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-gray-400 dark:text-dark-subtle">
            {selectedUsers.length > 0
              ? `${selectedUsers.length} selected`
              : 'Select people to chat with'}
          </span>
          <div className="flex gap-2">
            <button onClick={handleClose} className="btn-ghost text-sm">
              Cancel
            </button>
            <button
              onClick={handleCreate}
              disabled={creating || selectedUsers.length === 0}
              className="btn-primary text-sm"
            >
              {creating ? <Spinner size="xs" /> : 'Start Chat'}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Mode toggle */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200 dark:border-dark-border p-1 gap-1">
          {[
            { key: 'direct', icon: <IoPersonAddOutline />, label: 'Direct' },
            { key: 'group',  icon: <IoPeopleOutline />,   label: 'Group'  },
          ].map(({ key, icon, label }) => (
            <button
              key={key}
              onClick={() => setMode(key)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                mode === key
                  ? 'bg-primary text-white shadow-soft-sm'
                  : 'text-gray-600 dark:text-dark-subtle hover:bg-gray-50 dark:hover:bg-dark-surface'
              }`}
            >
              <span>{icon}</span>
              {label}
            </button>
          ))}
        </div>

        {/* Group name input */}
        {mode === 'group' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <input
              type="text"
              placeholder="Group name…"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="input text-sm"
              maxLength={50}
            />
          </motion.div>
        )}

        {/* Search */}
        <SearchBar
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onClear={clearSearch}
          placeholder="Search by name or email…"
          loading={loading}
          autoFocus
        />

        {/* Selected chips */}
        {selectedUsers.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {selectedUsers.map((u) => (
              <span
                key={u._id}
                className="flex items-center gap-1 pl-2 pr-1 py-0.5 bg-primary-50 dark:bg-dark-card text-primary dark:text-primary-300 rounded-full text-xs font-medium"
              >
                {u.username}
                <button
                  onClick={() => toggleUser(u)}
                  className="w-4 h-4 rounded-full hover:bg-primary-200 dark:hover:bg-dark-muted flex items-center justify-center transition-colors"
                >
                  <IoCloseOutline size={10} />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Results list */}
        <div className="max-h-56 overflow-y-auto space-y-0.5 -mx-1 px-1">
          {loading && results.length === 0 && (
            <div className="flex justify-center py-6">
              <Spinner size="md" />
            </div>
          )}

          {!loading && query && results.length === 0 && (
            <p className="text-center text-sm text-gray-400 dark:text-dark-subtle py-6">
              No users found for "{query}"
            </p>
          )}

          {!query && (
            <p className="text-center text-sm text-gray-400 dark:text-dark-subtle py-6">
              Type a name or email to search
            </p>
          )}

          {results.map((u) => {
            const selected = selectedUsers.some((s) => s._id === u._id);
            const online   = isUserOnline(u._id);
            return (
              <button
                key={u._id}
                onClick={() => toggleUser(u)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
                  transition-all duration-150 text-left
                  ${selected
                    ? 'bg-primary-50 dark:bg-dark-card'
                    : 'hover:bg-gray-50 dark:hover:bg-dark-surface'}
                `}
              >
                <Avatar
                  src={u.profilePic}
                  name={u.username}
                  userId={u._id}
                  size="sm"
                  online={online}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-dark-text truncate">
                    {u.username}
                  </p>
                  <p className="text-xs text-gray-400 dark:text-dark-subtle truncate">
                    {u.email}
                  </p>
                </div>
                {selected && (
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                    <IoCheckmark className="text-white" size={12} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
