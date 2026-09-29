// ─────────────────────────────────────────────────────────────
//  AppRouter — central route configuration
//
//  Route tree:
//    /login            → LoginPage      (guest only)
//    /register         → RegisterPage   (guest only)
//    /                 → AppLayout      (protected)
//      index           → HomePage       (chat list + empty state)
//      /chat/:id       → ChatPage       (full chat window)
//      /profile        → ProfilePage
//      /settings       → SettingsPage
//    *                 → NotFoundPage
//
//  All protected pages are lazy-loaded for code splitting.
//  Auth pages are NOT lazy — they must load instantly.
// ─────────────────────────────────────────────────────────────
import React, { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';

import ProtectedRoute from './ProtectedRoute';
import GuestRoute     from './GuestRoute';
import Loader         from '@/components/ui/Loader';

// ── Auth pages — eager (small, needed immediately) ───────────
import LoginPage    from '@/pages/Login/LoginPage';
import RegisterPage from '@/pages/Register/RegisterPage';

// ── Protected pages — lazy loaded ────────────────────────────
const AppLayout    = lazy(() => import('@/components/layout/AppLayout'));
const HomePage     = lazy(() => import('@/pages/Home/HomePage'));
const ChatPage     = lazy(() => import('@/pages/Chat/ChatPage'));
const ProfilePage      = lazy(() => import('@/pages/Profile/ProfilePage'));
const UserProfilePage  = lazy(() => import('@/pages/Profile/UserProfilePage'));
const GroupInfoPage    = lazy(() => import('@/pages/Group/GroupInfoPage'));
const SettingsPage = lazy(() => import('@/pages/Settings/SettingsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFound/NotFoundPage'));

/** Fallback shown while a lazy chunk is loading */
function PageLoader() {
  return <Loader fullscreen text="Loading…" />;
}

export default function AppRouter() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>

        {/* ── Guest-only routes ─────────────────────────── */}
        <Route element={<GuestRoute />}>
          <Route path="/login"    element={<LoginPage />}    />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* ── Protected routes ──────────────────────────── */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            {/* Home = chat list + welcome state */}
            <Route index element={<HomePage />} />
            {/* Individual chat window */}
            <Route path="/chat/:id" element={<ChatPage />} />
            {/* Own profile (edit) */}
            <Route path="/profile"           element={<ProfilePage />} />
            {/* Another user's profile (read-only) */}
            <Route path="/profile/:userId"   element={<UserProfilePage />} />
            {/* Group info (read-only) */}
            <Route path="/group/:chatId"     element={<GroupInfoPage />} />
            {/* Settings */}
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* ── 404 ───────────────────────────────────────── */}
        <Route path="*" element={<NotFoundPage />} />

      </Routes>
    </Suspense>
  );
}
