// ─────────────────────────────────────────────────────────────
//  ChatHeader — top bar of the chat window
//
//  Props:
//    chat     – full chat object with members[]
//    members  – populated member array from GET /api/chats/:id
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { useNavigate }  from 'react-router-dom';
import { motion }       from 'framer-motion';
import {
  IoArrowBackOutline,
  IoEllipsisVertical,
  IoVideocamOutline,
  IoCallOutline,
  IoPeopleOutline,
  IoPersonOutline,
} from 'react-icons/io5';

import Avatar   from '@/components/ui/Avatar';
import Tooltip  from '@/components/ui/Tooltip';
import Dropdown from '@/components/ui/Dropdown';
import { useAuth }   from '@/context/AuthContext';
import { useSocket } from '@/context/SocketContext';
import { useChat }   from '@/context/ChatContext';
import {
  getChatName,
  getChatAvatar,
  getOtherParticipant,
  timeAgo,
} from '@/utils/helpers';

export default function ChatHeader({ chat, members = [] }) {
  const { user }         = useAuth();
  const { isUserOnline } = useSocket();
  const { typingUsers }  = useChat();
  const navigate         = useNavigate();

  if (!chat) return null;

  // For direct chats, get the other participant from members list
  const enrichedChat  = { ...chat, members };
  const name          = getChatName(enrichedChat, user?._id);
  const avatarData    = getChatAvatar(enrichedChat, user?._id);
  const other         = !chat.isGroup ? getOtherParticipant(enrichedChat, user?._id) : null;
  const online        = !chat.isGroup && isUserOnline(other?._id);

  const isTyping      = (typingUsers[chat._id] || []).length > 0;
  const typerNames    = (typingUsers[chat._id] || []).map((u) => u.username);

  // Status line
  let statusLine = '';
  if (isTyping) {
    statusLine = chat.isGroup
      ? `${typerNames.join(', ')} ${typerNames.length === 1 ? 'is' : 'are'} typing…`
      : 'Typing…';
  } else if (!chat.isGroup) {
    if (online) statusLine = 'Online';
    else if (other?.lastSeen) statusLine = `Last seen ${timeAgo(other.lastSeen)}`;
  } else {
    statusLine = `${members.length} member${members.length !== 1 ? 's' : ''}`;
  }

  const menuItems = [
    {
      label: chat.isGroup ? 'Group info' : 'View profile',
      icon: chat.isGroup ? <IoPeopleOutline /> : <IoPersonOutline />,
      onClick: () => chat.isGroup
        ? navigate(`/group/${chat._id}`)
        : other && navigate(`/profile/${other._id}`),
    },
  ];

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="
        flex items-center gap-3 px-4 py-3 flex-shrink-0
        bg-white dark:bg-dark-surface
        border-b border-gray-100 dark:border-dark-border
        shadow-sm
      "
    >
      {/* Back button (useful on mobile) */}
      <button
        className="btn-icon md:hidden"
        onClick={() => navigate('/')}
        aria-label="Back to chat list"
      >
        <IoArrowBackOutline size={20} />
      </button>

      {/* Avatar + Name — clickable to open profile (direct) or group info (group) */}
      <button
        className="flex items-center gap-3 flex-1 min-w-0 text-left rounded-lg
          hover:bg-gray-50 dark:hover:bg-dark-card
          transition-colors px-1 -mx-1 py-0.5"
        onClick={() => {
          if (chat.isGroup) navigate(`/group/${chat._id}`);
          else if (other)   navigate(`/profile/${other._id}`);
        }}
        aria-label={chat.isGroup ? `View ${name} info` : `View ${name}'s profile`}
      >
        {/* Avatar */}
        {chat.isGroup ? (
          <div className="w-10 h-10 rounded-full bg-secondary-100 dark:bg-dark-muted flex items-center justify-center flex-shrink-0">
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

        {/* Name + status */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 dark:text-dark-text truncate">
            {name}
          </p>
          {statusLine && (
            <p className={`text-xs truncate ${
              isTyping ? 'text-accent font-medium italic' : 'text-gray-400 dark:text-dark-subtle'
            }`}>
              {statusLine}
            </p>
          )}
        </div>
      </button>

      {/* Action buttons */}
      <div className="flex items-center gap-1">
        <Tooltip content="Voice call" position="bottom">
          <button className="btn-icon" aria-label="Voice call" disabled>
            <IoCallOutline size={19} />
          </button>
        </Tooltip>
        <Tooltip content="Video call" position="bottom">
          <button className="btn-icon" aria-label="Video call" disabled>
            <IoVideocamOutline size={20} />
          </button>
        </Tooltip>
        <Dropdown
          trigger={
            <button className="btn-icon" aria-label="More options">
              <IoEllipsisVertical size={19} />
            </button>
          }
          items={menuItems}
          align="right"
        />
      </div>
    </motion.header>
  );
}
