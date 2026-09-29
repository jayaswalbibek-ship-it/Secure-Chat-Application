// ─────────────────────────────────────────────────────────────
//  useDebounce
//  Returns a debounced copy of `value` that only updates after
//  `delay` ms of no changes.  Used for search inputs.
// ─────────────────────────────────────────────────────────────
import { useEffect, useState } from 'react';

/**
 * @param {*}      value  – value to debounce
 * @param {number} delay  – debounce delay in ms (default 350)
 * @returns debounced value
 */
export function useDebounce(value, delay = 350) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export default useDebounce;
