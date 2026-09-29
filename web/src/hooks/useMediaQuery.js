// ─────────────────────────────────────────────────────────────
//  useMediaQuery
//  Tracks whether a CSS media query currently matches.
//  Used for responsive sidebar toggling.
//
//  Example:
//    const isMobile = useMediaQuery('(max-width: 768px)');
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';

/**
 * @param {string} query – CSS media query string
 * @returns {boolean}
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = (e) => setMatches(e.matches);

    // Modern API
    if (mql.addEventListener) {
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    }
    // Legacy fallback
    mql.addListener(handler);
    return () => mql.removeListener(handler);
  }, [query]);

  return matches;
}

export default useMediaQuery;
