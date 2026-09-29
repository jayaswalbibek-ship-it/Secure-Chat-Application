// ─────────────────────────────────────────────────────────────
//  useScrollToBottom
//  Attaches to a scrollable container ref and auto-scrolls to
//  the bottom whenever `deps` change (e.g. message list grows).
//  Also exposes a manual `scrollToBottom()` for the send button.
// ─────────────────────────────────────────────────────────────
import { useCallback, useEffect, useRef } from 'react';

/**
 * @param {Array}   deps     – dependency array that triggers auto-scroll
 * @param {boolean} [smooth] – use smooth scrolling (default true)
 * @returns {{ containerRef, scrollToBottom }}
 */
export function useScrollToBottom(deps = [], smooth = true) {
  const containerRef = useRef(null);
  // Sentinel element placed at the very end of the list
  const sentinelRef  = useRef(null);

  const scrollToBottom = useCallback(() => {
    if (sentinelRef.current) {
      sentinelRef.current.scrollIntoView({
        behavior: smooth ? 'smooth' : 'instant',
        block: 'end',
      });
    } else if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [smooth]);

  // Auto-scroll whenever deps change
  useEffect(() => {
    // Small tick so the DOM has rendered the new message first
    const id = requestAnimationFrame(scrollToBottom);
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { containerRef, sentinelRef, scrollToBottom };
}

export default useScrollToBottom;
