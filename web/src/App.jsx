// ─────────────────────────────────────────────────────────────
//  App.jsx — root component
//
//  Provider order (outermost → innermost):
//    ThemeProvider   — must be first so dark class applies before render
//    AuthProvider    — auth state + token
//    SocketProvider  — connects socket once auth is ready
//    ChatProvider    — chat/message state that needs socket + auth
//    BrowserRouter   — routing
//      AppRouter     — route tree
//
//  Global extras:
//    <Toaster>        — react-hot-toast container
//    AnimatePresence  — page-transition wrapper in AppRouter
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster }       from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';

import { ThemeProvider }  from '@/context/ThemeContext';
import { AuthProvider }   from '@/context/AuthContext';
import { SocketProvider } from '@/context/SocketContext';
import { ChatProvider }   from '@/context/ChatContext';
import AppRouter          from '@/routes/AppRouter';

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <ChatProvider>
            <BrowserRouter>
              <AnimatePresence mode="wait">
                <AppRouter />
              </AnimatePresence>

              {/* ── Toast notifications ──────────────────── */}
              <Toaster
                position="top-right"
                gutter={8}
                toastOptions={{
                  duration: 3000,
                  style: {
                    fontFamily: 'Inter, sans-serif',
                    fontSize:   '13px',
                    fontWeight: '500',
                    borderRadius: '12px',
                    padding: '10px 14px',
                    boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
                  },
                  success: {
                    iconTheme: { primary: '#20C997', secondary: '#fff' },
                    style: { background: '#fff', color: '#1a1a2e' },
                  },
                  error: {
                    iconTheme: { primary: '#ef4444', secondary: '#fff' },
                    style: { background: '#fff', color: '#1a1a2e' },
                  },
                }}
              />
            </BrowserRouter>
          </ChatProvider>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
