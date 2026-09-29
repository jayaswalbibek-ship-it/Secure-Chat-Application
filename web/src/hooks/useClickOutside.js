// ─────────────────────────────────────────────────────────────
//  useClickOutside
//  Calls `handler` when a pointer/touch event fires outside the
//  element referenced by `ref`.  Used for dropdowns and modals.
// ─────────────────────────────────────────────────────────────
import { useEffect } from 'react';

/**
 * @param {React.RefObject} ref     – ref attached to the container element
 * @param {Function}        handler – callback to invoke on outside click
 * @param {boolean}         enabled – optionally disable the listener
 */
export function useClickOutside(ref, handler, enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    const listener = (event) => {
      // Do nothing if clicking inside the ref element
      if (!ref.current || ref.current.contains(event.target)) return;
      handler(event);
    };

    document.addEventListener('mousedown',  listener);
    document.addEventListener('touchstart', listener);

    return () => {
      document.removeEventListener('mousedown',  listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [ref, handler, enabled]);
}

export default useClickOutside;
