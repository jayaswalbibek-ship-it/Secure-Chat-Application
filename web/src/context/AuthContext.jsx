// ─────────────────────────────────────────────────────────────
//  AuthContext
//
//  Manages the authenticated user + JWT token.
//  On mount it rehydrates state from localStorage, then validates
//  the token against GET /api/auth/me so stale tokens are caught.
//
//  Exposes:
//    user          – current user object | null
//    token         – JWT string | null
//    isAuthenticated – boolean
//    isLoading     – true while the initial /me check runs
//    login(email, password)  → void (throws on error)
//    register(username, email, password) → void (throws on error)
//    logout()      → void
//    updateUser(partial) → void  (local state patch after profile update)
// ─────────────────────────────────────────────────────────────
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import authService from '@/services/authService';
import {
  getToken,
  setToken,
  getStoredUser,
  setStoredUser,
  clearAuthStorage,
} from '@/utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,      setUser]      = useState(() => getStoredUser());
  const [token,     setTokenState] = useState(() => getToken());
  const [isLoading, setIsLoading] = useState(true); // rehydration guard

  // ── On mount: verify stored token with the server ────────────
  useEffect(() => {
    const verify = async () => {
      const storedToken = getToken();
      if (!storedToken) {
        setIsLoading(false);
        return;
      }
      try {
        const data = await authService.getMe();
        setUser(data.user);
        setStoredUser(data.user);
      } catch {
        // Token invalid or expired — clear everything
        clearAuthStorage();
        setUser(null);
        setTokenState(null);
      } finally {
        setIsLoading(false);
      }
    };
    verify();
  }, []);

  // ── Login ────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const data = await authService.login({ email, password });
    setToken(data.token);
    setStoredUser(data.user);
    setTokenState(data.token);
    setUser(data.user);
  }, []);

  // ── Register ─────────────────────────────────────────────────
  const register = useCallback(async (username, email, password) => {
    const data = await authService.register({ username, email, password });
    setToken(data.token);
    setStoredUser(data.user);
    setTokenState(data.token);
    setUser(data.user);
  }, []);

  // ── Logout ───────────────────────────────────────────────────
  const logout = useCallback(() => {
    clearAuthStorage();
    setUser(null);
    setTokenState(null);
  }, []);

  // ── Local state patch (used after profile updates) ───────────
  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...partial };
      setStoredUser(updated);
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Hook — must be used inside <AuthProvider> */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
