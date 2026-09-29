// ─────────────────────────────────────────────────────────────
//  useLocalStorage
//  useState-like hook that persists its value to localStorage.
//  Falls back to `initialValue` on parse errors or missing key.
// ─────────────────────────────────────────────────────────────
import { useCallback, useState } from 'react';

/**
 * @param {string} key           – localStorage key
 * @param {*}      initialValue  – default value if key is absent
 * @returns [storedValue, setValue, removeValue]
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value) => {
      try {
        // Allow function updater pattern: setValue(prev => ...)
        const valueToStore =
          typeof value === 'function' ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.warn(`useLocalStorage: could not set key "${key}"`, error);
      }
    },
    [key, storedValue],
  );

  const removeValue = useCallback(() => {
    try {
      setStoredValue(initialValue);
      window.localStorage.removeItem(key);
    } catch {/* ignore */}
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue];
}

export default useLocalStorage;
