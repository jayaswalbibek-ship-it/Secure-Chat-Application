// ─────────────────────────────────────────────────────────────
//  AppLayout — root shell for all authenticated pages
//
//  Desktop (≥ 768px):
//    ┌─────────┬──────────────┬──────────────────┐
//    │ NavRail │  Chat List   │   Chat Window    │
//    │  (64px) │  (320px)     │   (flex-1)       │
//    └─────────┴──────────────┴──────────────────┘
//
//  Mobile (< 768px):
//    Full-width panels; sidebar is a slide-in drawer.
//
//  The Outlet renders the matched child route inside the
//  chat-window column (ChatPage, ProfilePage, SettingsPage,
//  or the HomePage welcome state).
// ─────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import NavRail      from './NavRail';
import ChatListPanel from '../chat/ChatListPanel';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { overlayVariants, slideLeftVariants } from '@/utils/animations';

export default function AppLayout() {
  // Mobile drawer state — controls visibility of the chat list
  const [drawerOpen, setDrawerOpen] = useState(false);
  const isMobile = useMediaQuery('(max-width: 767px)');

  const toggleDrawer = () => setDrawerOpen((v) => !v);
  const closeDrawer  = () => setDrawerOpen(false);

  return (
    <div className="flex h-screen overflow-hidden bg-surface dark:bg-dark-bg">

      {/* ── 1. Nav rail (always visible) ──────────────────── */}
      <NavRail onMenuClick={toggleDrawer} />

      {/* ── 2. Chat list — desktop: static | mobile: drawer ─ */}
      {isMobile ? (
        <AnimatePresence>
          {drawerOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                key="drawer-backdrop"
                variants={overlayVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
                onClick={closeDrawer}
              />
              {/* Drawer panel */}
              <motion.div
                key="drawer-panel"
                variants={slideLeftVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="fixed left-16 top-0 bottom-0 z-50 w-80"
              >
                <ChatListPanel onChatSelect={closeDrawer} />
              </motion.div>
            </>
          )}
        </AnimatePresence>
      ) : (
        <div className="w-80 flex-shrink-0 border-r border-gray-100 dark:border-dark-border">
          <ChatListPanel />
        </div>
      )}

      {/* ── 3. Main content area (Outlet) ─────────────────── */}
      <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <Outlet />
      </main>
    </div>
  );
}
