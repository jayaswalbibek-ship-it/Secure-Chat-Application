// ─────────────────────────────────────────────────────────────
//  GuestRoute
//  Wraps routes that should only be accessible when logged OUT
//  (Login, Register).  If the user is already authenticated they
//  are redirected to the home/chat page.
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import Loader from '@/components/ui/Loader';

export default function GuestRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <Loader fullscreen text="Loading…" />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
