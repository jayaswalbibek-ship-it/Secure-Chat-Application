// ─────────────────────────────────────────────────────────────
//  UserProfilePage — read-only view of another user's profile
//
//  Route: /profile/:userId
//  Fetches the target user via GET /api/users/:id and displays
//  their avatar, username, bio, email, and member-since date.
// ─────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate }     from 'react-router-dom';
import { motion }                     from 'framer-motion';
import {
  IoArrowBackOutline,
  IoMailOutline,
  IoPersonOutline,
  IoInformationCircleOutline,
  IoCalendarOutline,
} from 'react-icons/io5';

import Avatar        from '@/components/ui/Avatar';
import { Spinner }   from '@/components/ui/Loader';
import { useSocket } from '@/context/SocketContext';
import { pageVariants } from '@/utils/animations';
import { formatChatTime } from '@/utils/helpers';
import userService   from '@/services/userService';

export default function UserProfilePage() {
  const { userId }       = useParams();
  const navigate         = useNavigate();
  const { isUserOnline } = useSocket();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    setError('');

    userService
      .getUserById(userId)
      .then((data) => setProfile(data.user))
      .catch((err) => setError(err.message || 'Could not load profile'))
      .finally(() => setLoading(false));
  }, [userId]);

  const online = profile ? isUserOnline(profile._id) : false;

  // ── Loading ──────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  // ── Error ────────────────────────────────────────────────────
  if (error || !profile) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-6">
        <IoPersonOutline size={48} className="text-gray-300 dark:text-dark-muted" />
        <p className="text-gray-500 dark:text-dark-subtle">
          {error || 'User not found.'}
        </p>
        <button className="btn-secondary" onClick={() => navigate(-1)}>
          Go back
        </button>
      </div>
    );
  }

  // ── Profile view ─────────────────────────────────────────────
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex-1 overflow-y-auto"
    >
      <div className="max-w-xl mx-auto px-4 py-8 space-y-6">

        {/* ── Back button + title ──────────────────────────── */}
        <div className="flex items-center gap-3">
          <button
            className="btn-icon"
            onClick={() => navigate(-1)}
            aria-label="Go back"
          >
            <IoArrowBackOutline size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-text">
              Profile
            </h1>
            <p className="text-sm text-gray-500 dark:text-dark-subtle mt-0.5">
              Viewing {profile.username}'s profile
            </p>
          </div>
        </div>

        {/* ── Avatar card ──────────────────────────────────── */}
        <div className="card p-6 flex flex-col sm:flex-row items-center gap-6">
          <Avatar
            src={profile.profilePic || ''}
            name={profile.username}
            userId={profile._id}
            size="2xl"
            online={online}
            className="ring-4 ring-primary-100 dark:ring-dark-border flex-shrink-0"
          />

          <div className="text-center sm:text-left space-y-1.5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-dark-text">
              {profile.username}
            </h2>

            {profile.email && (
              <p className="text-sm text-gray-500 dark:text-dark-subtle">
                {profile.email}
              </p>
            )}

            {/* Online status chip */}
            <div className="flex items-center justify-center sm:justify-start gap-1.5">
              <span className={`w-2 h-2 rounded-full ${online ? 'bg-accent' : 'bg-gray-300 dark:bg-dark-muted'}`} />
              <span className="text-xs text-gray-500 dark:text-dark-subtle">
                {online ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* ── Info card ────────────────────────────────────── */}
        <div className="card p-6 space-y-5">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-dark-border">
            <IoPersonOutline className="text-primary" size={18} />
            <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-text">
              Personal Information
            </h3>
          </div>

          {/* Username row */}
          <InfoRow
            icon={<IoPersonOutline size={16} />}
            label="Username"
            value={profile.username}
          />

          {/* Email row */}
          {profile.email && (
            <InfoRow
              icon={<IoMailOutline size={16} />}
              label="Email"
              value={profile.email}
            />
          )}

          {/* Bio row */}
          {profile.bio && (
            <InfoRow
              icon={<IoInformationCircleOutline size={16} />}
              label="Bio"
              value={profile.bio}
            />
          )}

          {/* Member since */}
          {profile.createdAt && (
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-dark-subtle pt-1">
              <IoCalendarOutline size={15} />
              <span>Member since {formatChatTime(profile.createdAt)}</span>
            </div>
          )}
        </div>

      </div>
    </motion.div>
  );
}

// ── Small helper component ───────────────────────────────────
function InfoRow({ icon, label, value }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-400 dark:text-dark-subtle uppercase tracking-wide">
        {label}
      </label>
      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-dark-text">
        <span className="text-gray-400">{icon}</span>
        <span>{value}</span>
      </div>
    </div>
  );
}
