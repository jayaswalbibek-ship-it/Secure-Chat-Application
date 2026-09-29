// ─────────────────────────────────────────────────────────────
//  ThemeContext
//
//  Manages light / dark mode.
//  • Reads the persisted preference from localStorage on mount.
//  • Applies / removes the "dark" class on <html> so Tailwind's
//    darkMode: 'class' strategy works correctly.
//  • Exposes: theme, isDark, toggleTheme, setTheme
// ─────────────────────────────────────────────────────────────
import React, { createContext, useContext, useEffect, useState } from 'react';
import { getStoredTheme, setStoredTheme } from '@/utils/storage';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => getStoredTheme());

  // Sync <html> class whenever theme changes
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setStoredTheme(theme);
  }, [theme]);

  /** Switch between 'light' and 'dark'. */
  const toggleTheme = () =>
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));

  /** Set an explicit theme value. */
  const setTheme = (value) => {
    if (value === 'light' || value === 'dark') setThemeState(value);
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

/** Hook — must be used inside <ThemeProvider> */
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}

export default ThemeContext;
