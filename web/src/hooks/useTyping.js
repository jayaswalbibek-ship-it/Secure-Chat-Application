// ─────────────────────────────────────────────────────────────
//  useTyping
//  Emits `typing` / `stop_typing` socket events with debouncing.
//  Call `onType()` from the message input's onChange handler.
// ─────────────────────────────────────────────────────────────
import { useCallback, useRef } from 'react';
import { useSocket } from '@/context/SocketContext';
import { TYPING_DEBOUNCE_MS } from '@/utils/constants';

/**
 * @param {string} chatId – the active chat's _id
 * @returns {{ onType: Function, onBlur: Function }}
 */
export function useTyping(chatId) {
  const { socket } = useSocket();
  const isTypingRef = useRef(false);
  const timerRef    = useRef(null);

  /** Call this every time the user types a character. */
  const onType = useCallback(() => {
    if (!chatId) return;

    // Send typing event only once per "session"
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.startTyping(chatId);
    }

    // Reset the auto-stop timer
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      isTypingRef.current = false;
      socket.stopTyping(chatId);
    }, TYPING_DEBOUNCE_MS);
  }, [chatId, socket]);

  /** Call this when the input loses focus. */
  const onBlur = useCallback(() => {
    if (!chatId || !isTypingRef.current) return;
    clearTimeout(timerRef.current);
    isTypingRef.current = false;
    socket.stopTyping(chatId);
  }, [chatId, socket]);

  return { onType, onBlur };
}

export default useTyping;
