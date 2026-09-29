// ─────────────────────────────────────────────────────────────
//  ProtectedRoute
//  Wraps any route that requires authentication.
//  • While auth is rehydrating (isLoading) → shows fullscreen loader
//  • If not authenticated → redirects to /login, preserving the
//    intended destination in location.state.from so LoginPage can
//    redirect back after a successful login
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import Loader from '@/components/ui/Loader';

export default function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Still verifying the stored token against the server
  if (isLoading) {
    return <Loader fullscreen text="Securing your session…" />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Render the matched child route
  return <Outlet />;
}
