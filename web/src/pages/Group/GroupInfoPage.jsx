// ─────────────────────────────────────────────────────────────
//  GroupInfoPage — read-only view of a group chat
//
//  Route: /group/:chatId
//  Fetches the group via GET /api/chats/:id and displays
//  the group name, member count, created-by, created date,
//  and a scrollable members list with online indicators.
// ─────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate }     from 'react-router-dom';
import { motion }                     from 'framer-motion';
import {
  IoArrowBackOutline,
  IoPeopleOutline,
  IoPersonOutline,
  IoCalendarOutline,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5';

import Avatar           from '@/components/ui/Avatar';
import { Spinner }      from '@/components/ui/Loader';
import { useAuth }      from '@/context/AuthContext';
import { useSocket }    from '@/context/SocketContext';
import { pageVariants } from '@/utils/animations';
import { formatChatTime } from '@/utils/helpers';
import chatService      from '@/services/chatService';

export default function GroupInfoPage() {
  const { chatId }       = useParams();
  const navigate         = useNavigate();
  const { user }         = useAuth();
  const { isUserOnline } = useSocket();

  const [group,   setGroup]   = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    if (!chatId) return;
    setLoading(true);
    setError('');

    chatService
      .getChat(chatId)
      .then((data) => {
        if (!data.chat?.isGroup) {
          setError('This is not a group chat.');
          return;
        }
        setGroup(data.chat);
        // Flatten ChatMember join docs → plain user objects
        setMembers((data.members || []).map((m) => ({
          ...( m.user ?? m ),
          role: m.role,
        })));
      })
      .catch((err) => setError(err.message || 'Could not load group info'))
      .finally(() => setLoading(false));
  }, [chatId]);

  // ── Loading ──────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────
  if (error || !group) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-6">
        <IoPeopleOutline size={48} className="text-gray-300 dark:text-dark-muted" />
        <p className="text-gray-500 dark:text-dark-subtle">
          {error || 'Group not found.'}
        </p>
        <button className="btn-secondary" onClick={() => navigate(-1)}>
          Go back
        </button>
      </div>
    );
  }

  const createdBy = group.createdBy;

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex-1 overflow-y-auto"
    >
      <div className="max-w-xl mx-auto px-4 py-8 space-y-6">

        {/* ── Back + title ─────────────────────────────────── */}
        <div className="flex items-center gap-3">
          <button
            className="btn-icon"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            <IoArrowBackOutline size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-text">
              Group Info
            </h1>
            <p className="text-sm text-gray-500 dark:text-dark-subtle mt-0.5">
              {members.length} member{members.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        {/* ── Group identity card ───────────────────────────── */}
        <div className="card p-6 flex flex-col sm:flex-row items-center gap-6">
          {/* Group avatar */}
          <div className="w-20 h-20 rounded-full bg-secondary-100 dark:bg-dark-muted flex items-center justify-center flex-shrink-0 ring-4 ring-primary-100 dark:ring-dark-border">
            <IoPeopleOutline className="text-secondary dark:text-secondary-400" size={36} />
          </div>

          <div className="text-center sm:text-left space-y-1.5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-dark-text">
              {group.name}
            </h2>
            <p className="text-sm text-gray-500 dark:text-dark-subtle">
              Group · {members.length} member{members.length !== 1 ? 's' : ''}
            </p>
            {group.createdAt && (
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-gray-400 dark:text-dark-subtle">
                <IoCalendarOutline size={13} />
                <span>Created {formatChatTime(group.createdAt)}</span>
              </div>
            )}
          </div>
        </div>

        {/* ── Created by ───────────────────────────────────── */}
        {createdBy && (
          <div className="card p-4 flex items-center gap-3">
            <IoShieldCheckmarkOutline className="text-primary flex-shrink-0" size={18} />
            <div>
              <p className="text-xs font-medium text-gray-400 dark:text-dark-subtle uppercase tracking-wide">
                Created by
              </p>
              <p className="text-sm font-semibold text-gray-800 dark:text-dark-text">
                {createdBy.username}
                {createdBy._id === user?._id ? ' (you)' : ''}
              </p>
            </div>
          </div>
        )}

        {/* ── Members list ─────────────────────────────────── */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-dark-border">
            <IoPeopleOutline className="text-primary" size={18} />
            <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-text">
              Members
            </h3>
            <span className="ml-auto text-xs text-gray-400 dark:text-dark-subtle">
              {members.length}
            </span>
          </div>

          <ul className="space-y-3">
            {members.map((member) => {
              const online  = isUserOnline(member._id);
              const isMe    = member._id === user?._id;
              const isAdmin = member.role === 'admin';

              return (
                <li key={member._id} className="flex items-center gap-3">
                  {/* Clickable avatar → profile */}
                  <button
                    className="flex-shrink-0 rounded-full focus:outline-none focus:ring-2 focus:ring-primary"
                    onClick={() => !isMe && navigate(`/profile/${member._id}`)}
                    disabled={isMe}
                    aria-label={isMe ? 'You' : `View ${member.username}'s profile`}
                  >
                    <Avatar
                      src={member.profilePic || ''}
                      name={member.username}
                      userId={member._id}
                      size="sm"
                      online={online}
                    />
                  </button>

                  {/* Name + role */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-dark-text truncate">
                      {member.username}
                      {isMe && (
                        <span className="ml-1 text-xs text-gray-400 dark:text-dark-subtle font-normal">
                          (you)
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-dark-subtle">
                      {online ? 'Online' : 'Offline'}
                    </p>
                  </div>

                  {/* Admin badge */}
                  {isAdmin && (
                    <span className="flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full bg-primary-50 dark:bg-dark-card text-primary dark:text-primary-300 border border-primary-100 dark:border-dark-border">
                      Admin
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

      </div>
    </motion.div>
  );
}
