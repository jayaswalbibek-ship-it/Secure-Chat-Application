// ─────────────────────────────────────────────────────────────
//  ChatContext
//
//  Central state for the chat UI.
//  Handles:
//    • Fetching & caching the user's chat list
//    • Active chat selection
//    • Per-chat message lists (keyed by chatId)
//    • Unread badge counts
//    • Typing indicators (keyed by chatId → Set of user objects)
//    • Real-time socket event wiring (new_message, typing, etc.)
//
//  Exposes:
//    chats, chatsLoading, chatsError
//    activeChat, setActiveChat(chat)
//    messages, messagesLoading
//    unreadCounts          – { [chatId]: number }
//    typingUsers           – { [chatId]: User[] }
//    sendMessage(payload)  – via socket with REST fallback
//    fetchMessages(chatId) – load / reload messages for a chat
//    fetchChats()          – reload chat list
//    createChat(data)      – create and immediately select
//    markChatRead(chatId)  – zero the unread counter locally
//    addMessageToChat(msg) – inject a message (used by socket handler)
// ─────────────────────────────────────────────────────────────
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import chatService    from '@/services/chatService';
import messageService from '@/services/messageService';
import { useAuth }   from './AuthContext';
import { useSocket } from './SocketContext';
import { SOCKET_EVENTS } from '@/utils/constants';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const { socket }                = useSocket();

  // ── Chat list state ──────────────────────────────────────────
  const [chats,        setChats]        = useState([]);
  const [chatsLoading, setChatsLoading] = useState(false);
  const [chatsError,   setChatsError]   = useState(null);

  // ── Active chat ──────────────────────────────────────────────
  const [activeChat, setActiveChatState] = useState(null);

  // ── Messages: { [chatId]: Message[] } ───────────────────────
  const [messages,        setMessages]        = useState({});
  const [messagesLoading, setMessagesLoading] = useState(false);

  // ── Unread counts: { [chatId]: number } ─────────────────────
  const [unreadCounts, setUnreadCounts] = useState({});

  // ── Typing: { [chatId]: User[] } ────────────────────────────
  const [typingUsers, setTypingUsers] = useState({});

  // Typing timeout refs so we can clear them
  const typingTimers = useRef({});

  // Keep stable refs to avoid stale closures in socket handlers
  const activeChatRef = useRef(activeChat);
  activeChatRef.current = activeChat;
  const userRef = useRef(user);
  userRef.current = user;

  // ── Fetch chat list ──────────────────────────────────────────
  const fetchChats = useCallback(async () => {
    if (!isAuthenticated) return;
    setChatsLoading(true);
    setChatsError(null);
    try {
      const data = await chatService.getChats();
      setChats(data.chats || []);
    } catch (err) {
      setChatsError(err.message);
    } finally {
      setChatsLoading(false);
    }
  }, [isAuthenticated]);

  // Load chats on auth
  useEffect(() => {
    if (isAuthenticated) fetchChats();
    else {
      setChats([]);
      setActiveChat(null);
      setMessages({});
      setUnreadCounts({});
    }
  }, [isAuthenticated, fetchChats]);

  // ── Set active chat + join socket room ───────────────────────
  const setActiveChat = useCallback((chat) => {
    // Leave previous room
    if (activeChatRef.current) {
      socket.leaveChat(activeChatRef.current._id);
    }
    setActiveChatState(chat);

    if (chat) {
      // Zero unread for this chat
      setUnreadCounts((prev) => ({ ...prev, [chat._id]: 0 }));
      // Join socket room
      socket.joinChat(chat._id);
    }
  }, [socket]);

  // ── Fetch messages for a chat ────────────────────────────────
  const fetchMessages = useCallback(async (chatId) => {
    if (!chatId) return;
    setMessagesLoading(true);
    try {
      const data = await messageService.getMessages(chatId);
      setMessages((prev) => ({ ...prev, [chatId]: data.messages || [] }));
    } catch (err) {
      console.error('fetchMessages error:', err.message);
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  // Load messages when active chat changes
  useEffect(() => {
    if (activeChat?._id) fetchMessages(activeChat._id);
  }, [activeChat?._id, fetchMessages]);

  // ── Request notification permission on mount ──────────────────
  useEffect(() => {
    if (isAuthenticated && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [isAuthenticated]);

  // ── Add a message to local state (called from socket handler) ─
  // Only called for messages from OTHER users (backend now uses
  // socket.to() instead of io.to() so sender doesn't get this).
  const addMessageToChat = useCallback((message) => {
    const chatId = message.chat?._id || message.chat;
    if (!chatId) return;

    setMessages((prev) => {
      const existing = prev[chatId] || [];
      // Deduplicate: skip if we already have this _id
      if (existing.some((m) => m._id === message._id)) return prev;
      return { ...prev, [chatId]: [...existing, message] };
    });

    // Update last message preview and move chat to top
    setChats((prev) => {
      const now = new Date().toISOString();
      const updated = prev.map((c) =>
        c._id === chatId ? { ...c, lastMessage: message, updatedAt: now } : c
      );
      // Resort by updatedAt descending
      return updated.sort((a, b) => 
        new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
      );
    });

    // Increment unread only if this chat is not currently active
    const isActive = activeChatRef.current?._id === chatId;
    if (!isActive) {
      setUnreadCounts((prev) => ({
        ...prev,
        [chatId]: (prev[chatId] || 0) + 1,
      }));

      // Show browser notification if not in active chat and permission granted
      if ('Notification' in window && Notification.permission === 'granted') {
        const sender = message.sender?.username || 'Someone';
        const body = message.type === 'text' 
          ? message.content 
          : `Sent ${message.type === 'image' ? 'an image' : message.type === 'file' ? 'a file' : 'a message'}`;
        
        const notification = new Notification(`${sender}`, {
          body,
          icon: message.sender?.profilePic || '/favicon.ico',
          tag: chatId, // Replace previous notification for same chat
          badge: '/favicon.ico',
          requireInteraction: false,
        });

        // Auto-close after 5 seconds
        setTimeout(() => notification.close(), 5000);

        // Click notification to open the chat
        notification.onclick = () => {
          window.focus();
          notification.close();
          // Find and set the active chat
          setChats((prev) => {
            const chat = prev.find((c) => c._id === chatId);
            if (chat) setActiveChatState(chat);
            return prev;
          });
        };
      }
    }
  }, []);

  // ── Send message (optimistic + socket) ──────────────────────
  const sendMessage = useCallback(
    ({ chatId, content, type = 'text', fileUrl = '' }) => {
      return new Promise((resolve, reject) => {
        // Build a temporary optimistic message so it appears instantly
        const tempId = `temp_${Date.now()}_${Math.random()}`;
        const optimisticMsg = {
          _id:       tempId,
          chat:      chatId,
          content,
          type,
          fileUrl,
          readBy:    [userRef.current?._id],
          createdAt: new Date().toISOString(),
          sender: {
            _id:        userRef.current?._id,
            username:   userRef.current?.username,
            profilePic: userRef.current?.profilePic,
            email:      userRef.current?.email,
          },
          _optimistic: true,
        };

        // Show it immediately in the UI
        setMessages((prev) => {
          const existing = prev[chatId] || [];
          return { ...prev, [chatId]: [...existing, optimisticMsg] };
        });

        // Helper: replace temp with real message and update chat list preview
        const confirmMessage = (realMsg) => {
          setMessages((prev) => {
            const list = prev[chatId] || [];
            // If real message already exists (e.g. added by new_message event), just remove temp
            const hasReal = list.some((m) => m._id === realMsg._id);
            if (hasReal) {
              return { ...prev, [chatId]: list.filter((m) => m._id !== tempId) };
            }
            return {
              ...prev,
              [chatId]: list.map((m) => (m._id === tempId ? realMsg : m)),
            };
          });
          // Update lastMessage and move chat to top by setting updatedAt to now
          setChats((prev) => {
            const now = new Date().toISOString();
            const updated = prev.map((c) =>
              c._id === chatId ? { ...c, lastMessage: realMsg, updatedAt: now } : c
            );
            // Resort by updatedAt descending so this chat appears at top
            return updated.sort((a, b) => 
              new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
            );
          });
        };

        // Helper: remove temp message on failure
        const rollback = () => {
          setMessages((prev) => {
            const list = prev[chatId] || [];
            return { ...prev, [chatId]: list.filter((m) => m._id !== tempId) };
          });
        };

        // If socket is not connected, fall back to REST immediately
        if (!socket?.socket?.connected) {
          messageService
            .sendMessage({ chatId, content, type, fileUrl })
            .then((data) => {
              confirmMessage(data.message);
              resolve(data.message);
            })
            .catch((err) => { rollback(); reject(err); });
          return;
        }

        // Send via socket; on ack replace optimistic with real message
        socket.sendMessage({ chatId, content, type, fileUrl }, (ack) => {
          if (ack?.success) {
            confirmMessage(ack.message);
            resolve(ack.message);
          } else {
            // Socket ack failed — fall back to REST
            messageService
              .sendMessage({ chatId, content, type, fileUrl })
              .then((data) => {
                confirmMessage(data.message);
                resolve(data.message);
              })
              .catch((err) => { rollback(); reject(err); });
          }
        });
      });
    },
    [socket],
  );

  // ── Create chat ───────────────────────────────────────────────
  const createChat = useCallback(async ({ memberIds, name, isGroup }) => {
    const data = await chatService.createChat({ memberIds, name, isGroup });
    const newChat = data.chat;
    // Add to list (or update if already exists)
    setChats((prev) => {
      const exists = prev.some((c) => c._id === newChat._id);
      return exists
        ? prev.map((c) => (c._id === newChat._id ? newChat : c))
        : [newChat, ...prev];
    });
    setActiveChat(newChat);
    return data;
  }, [setActiveChat]);

  // ── Mark chat as read locally ────────────────────────────────
  const markChatRead = useCallback((chatId) => {
    setUnreadCounts((prev) => ({ ...prev, [chatId]: 0 }));
  }, []);

  // ── Socket event handlers ─────────────────────────────────────
  useEffect(() => {
    const rawSocket = socket?.socket;
    if (!rawSocket) return;

    // New message received
    const onNewMessage = (message) => {
      addMessageToChat(message);
    };

    // Typing started
    const onTyping = ({ chatId, user: typingUser }) => {
      setTypingUsers((prev) => {
        const current = prev[chatId] || [];
        if (current.some((u) => u._id === typingUser._id)) return prev;
        return { ...prev, [chatId]: [...current, typingUser] };
      });

      // Auto-clear after 3 s if stop_typing never fires
      const key = `${chatId}-${typingUser._id}`;
      clearTimeout(typingTimers.current[key]);
      typingTimers.current[key] = setTimeout(() => {
        setTypingUsers((prev) => {
          const next = (prev[chatId] || []).filter((u) => u._id !== typingUser._id);
          return { ...prev, [chatId]: next };
        });
      }, 3000);
    };

    // Typing stopped
    const onStopTyping = ({ chatId, user: typingUser }) => {
      setTypingUsers((prev) => {
        const next = (prev[chatId] || []).filter((u) => u._id !== typingUser._id);
        return { ...prev, [chatId]: next };
      });
      const key = `${chatId}-${typingUser._id}`;
      clearTimeout(typingTimers.current[key]);
    };

    // Message read update
    const onMessageRead = (updatedMessage) => {
      const chatId = updatedMessage.chat?._id || updatedMessage.chat;
      setMessages((prev) => {
        const list = prev[chatId];
        if (!list) return prev;
        return {
          ...prev,
          [chatId]: list.map((m) =>
            m._id === updatedMessage._id ? updatedMessage : m,
          ),
        };
      });
    };

    rawSocket.on(SOCKET_EVENTS.NEW_MESSAGE,  onNewMessage);
    rawSocket.on(SOCKET_EVENTS.TYPING,       onTyping);
    rawSocket.on(SOCKET_EVENTS.STOP_TYPING,  onStopTyping);
    rawSocket.on(SOCKET_EVENTS.MESSAGE_READ, onMessageRead);

    return () => {
      rawSocket.off(SOCKET_EVENTS.NEW_MESSAGE,  onNewMessage);
      rawSocket.off(SOCKET_EVENTS.TYPING,       onTyping);
      rawSocket.off(SOCKET_EVENTS.STOP_TYPING,  onStopTyping);
      rawSocket.off(SOCKET_EVENTS.MESSAGE_READ, onMessageRead);
    };
  }, [socket, addMessageToChat]);

  // ── Total unread count (for nav badge) ────────────────────────
  const totalUnread = Object.values(unreadCounts).reduce((a, b) => a + b, 0);

  return (
    <ChatContext.Provider
      value={{
        // Chat list
        chats,
        chatsLoading,
        chatsError,
        fetchChats,
        // Active chat
        activeChat,
        setActiveChat,
        // Messages
        messages,
        messagesLoading,
        fetchMessages,
        addMessageToChat,
        // Actions
        sendMessage,
        createChat,
        markChatRead,
        // Unread
        unreadCounts,
        totalUnread,
        // Typing
        typingUsers,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

/** Hook — must be used inside <ChatProvider> */
export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}

export default ChatContext;
