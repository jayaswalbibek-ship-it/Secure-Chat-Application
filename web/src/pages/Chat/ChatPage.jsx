// ─────────────────────────────────────────────────────────────
//  ChatPage — full chat window rendered inside AppLayout Outlet
//  Route: /chat/:id
// ─────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate }     from 'react-router-dom';
import toast                          from 'react-hot-toast';

import ChatHeader    from '@/components/chat/ChatHeader';
import MessageList   from '@/components/chat/MessageList';
import MessageInput  from '@/components/chat/MessageInput';
import { SkeletonMessages } from '@/components/ui/SkeletonLoader';
import { useChat }   from '@/context/ChatContext';
import chatService   from '@/services/chatService';

export default function ChatPage() {
  const { id }          = useParams();
  const navigate        = useNavigate();
  const { setActiveChat, messagesLoading } = useChat();

  const [chat,    setChat]    = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load chat + members from server on mount / id change
  useEffect(() => {
    if (!id) return;

    let cancelled = false;
    setLoading(true);

    chatService.getChat(id)
      .then((data) => {
        if (cancelled) return;
        setChat(data.chat);
        // data.members is an array of ChatMember join docs: { _id, user: {...}, role }
        // Flatten to plain user objects so helpers like getOtherParticipant
        // can match on user._id correctly.
        const flatMembers = (data.members || []).map((m) => m.user ?? m);
        setMembers(flatMembers);
        setActiveChat(data.chat);
      })
      .catch((err) => {
        if (cancelled) return;
        toast.error(err.message || 'Could not load chat');
        navigate('/', { replace: true });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [id, setActiveChat, navigate]);

  if (loading) {
    return (
      <div className="flex flex-col h-full">
        {/* Placeholder header skeleton */}
        <div className="h-16 bg-white dark:bg-dark-surface border-b border-gray-100 dark:border-dark-border flex items-center px-4 gap-3">
          <div className="w-10 h-10 rounded-full skeleton" />
          <div className="space-y-1.5">
            <div className="w-28 h-3 skeleton rounded-full" />
            <div className="w-16 h-2.5 skeleton rounded-full" />
          </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <SkeletonMessages count={8} />
        </div>
        <div className="h-20 bg-white dark:bg-dark-surface border-t border-gray-100 dark:border-dark-border" />
      </div>
    );
  }

  if (!chat) return null;

  return (
    <div className="flex flex-col h-full">
      <ChatHeader chat={chat} members={members} />
      <MessageList  chatId={chat._id} />
      <MessageInput chatId={chat._id} />
    </div>
  );
}
