// ─────────────────────────────────────────────────────────────
//  ProfilePage — view and edit the current user's profile
//
//  Sections:
//    • Avatar upload (click or drag)
//    • Display name, username, bio fields (RHF + Zod)
//    • Read-only email
//    • Member since date
//    • Online status badge
// ─────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';
import { useForm }    from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion }     from 'framer-motion';
import toast          from 'react-hot-toast';
import {
  IoCameraOutline,
  IoMailOutline,
  IoPersonOutline,
  IoInformationCircleOutline,
  IoCalendarOutline,
  IoCheckmarkCircle,
  IoShieldCheckmarkOutline,
} from 'react-icons/io5';

import InputField        from '@/components/ui/InputField';
import Avatar            from '@/components/ui/Avatar';
import { Spinner }       from '@/components/ui/Loader';
import { useAuth }       from '@/context/AuthContext';
import { useSocket }     from '@/context/SocketContext';
import { profileSchema } from '@/utils/validators';
import { pageVariants }  from '@/utils/animations';
import { getFileUrl, formatChatTime } from '@/utils/helpers';
import userService       from '@/services/userService';
import uploadService     from '@/services/uploadService';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const { isConnected }      = useSocket();
  const fileInputRef         = useRef(null);

  const [avatarUrl,       setAvatarUrl]       = useState(user?.profilePic || '');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [saveSuccess,     setSaveSuccess]     = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      username: user?.username || '',
      bio:      user?.bio      || '',
    },
  });

  // Sync form when user object updates
  useEffect(() => {
    reset({ username: user?.username || '', bio: user?.bio || '' });
    setAvatarUrl(user?.profilePic || '');
  }, [user, reset]);

  // ── Avatar upload ────────────────────────────────────────────
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setAvatarUrl(objectUrl);
    setAvatarUploading(true);

    try {
      const data = await uploadService.uploadFile(file);
      URL.revokeObjectURL(objectUrl);
      const serverUrl = data.file.url;
      setAvatarUrl(serverUrl);
      // Persist immediately
      const res = await userService.updateProfile({ profilePic: serverUrl });
      updateUser(res.user);
      toast.success('Profile photo updated!');
    } catch (err) {
      setAvatarUrl(user?.profilePic || '');
      toast.error(err.message || 'Avatar upload failed');
    } finally {
      setAvatarUploading(false);
      e.target.value = '';
    }
  };

  // ── Save profile ─────────────────────────────────────────────
  const onSubmit = async (data) => {
    try {
      const res = await userService.updateProfile(data);
      updateUser(res.user);
      reset({ username: res.user.username, bio: res.user.bio || '' });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
      toast.success('Profile saved!');
    } catch (err) {
      toast.error(err.message || 'Could not save profile');
    }
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex-1 overflow-y-auto"
    >
      <div className="max-w-xl mx-auto px-4 py-8 space-y-6">

        {/* ── Page title ───────────────────────────────────── */}
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-dark-text">My Profile</h1>
          <p className="text-sm text-gray-500 dark:text-dark-subtle mt-0.5">
            Manage your personal information
          </p>
        </div>

        {/* ── Avatar card ──────────────────────────────────── */}
        <div className="card p-6 flex flex-col sm:flex-row items-center gap-6">
          {/* Avatar click-to-upload */}
          <div
            className="relative group cursor-pointer flex-shrink-0"
            onClick={() => fileInputRef.current?.click()}
            role="button"
            aria-label="Change profile photo"
          >
            <Avatar
              src={avatarUrl}
              name={user?.username}
              userId={user?._id}
              size="2xl"
              online={isConnected}
              className="ring-4 ring-primary-100 dark:ring-dark-border"
            />
            <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              {avatarUploading
                ? <Spinner size="md" />
                : <IoCameraOutline className="text-white" size={26} />
              }
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>

          {/* Info summary */}
          <div className="text-center sm:text-left space-y-1.5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-dark-text">
              {user?.username}
            </h2>
            <p className="text-sm text-gray-500 dark:text-dark-subtle">{user?.email}</p>

            {/* Status chip */}
            <div className="flex items-center justify-center sm:justify-start gap-1.5">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-accent' : 'bg-gray-300'}`} />
              <span className="text-xs text-gray-500 dark:text-dark-subtle">
                {isConnected ? 'Online' : 'Offline'}
              </span>
            </div>

            <p className="text-xs text-gray-400 dark:text-dark-subtle">
              Click the photo to change it
            </p>
          </div>
        </div>

        {/* ── Edit form ────────────────────────────────────── */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="card p-6 space-y-5">
            <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-dark-border">
              <IoPersonOutline className="text-primary" size={18} />
              <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-text">
                Personal Information
              </h3>
            </div>

            {/* Username */}
            <InputField
              label="Username"
              type="text"
              placeholder="john_doe"
              leftIcon={<IoPersonOutline size={16} />}
              error={errors.username?.message}
              {...register('username')}
            />

            {/* Bio */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-dark-text">
                Bio
              </label>
              <div className="relative">
                <IoInformationCircleOutline
                  size={16}
                  className="absolute left-3 top-3 text-gray-400 pointer-events-none"
                />
                <textarea
                  placeholder="Tell others a little about yourself…"
                  rows={3}
                  maxLength={150}
                  className={`input pl-10 resize-none ${errors.bio ? 'input-error' : ''}`}
                  {...register('bio')}
                />
              </div>
              {errors.bio && (
                <p className="text-xs text-red-500">{errors.bio.message}</p>
              )}
            </div>

            {/* Read-only email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700 dark:text-dark-text">
                Email address
              </label>
              <div className="relative flex items-center">
                <IoMailOutline size={16} className="absolute left-3 text-gray-400 pointer-events-none" />
                <input
                  type="email"
                  value={user?.email || ''}
                  readOnly
                  className="input pl-10 opacity-60 cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-gray-400 dark:text-dark-subtle">
                Email cannot be changed
              </p>
            </div>

            {/* Member since */}
            {user?.createdAt && (
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-dark-subtle pt-1">
                <IoCalendarOutline size={15} />
                <span>Member since {formatChatTime(user.createdAt)}</span>
              </div>
            )}

            {/* Submit */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                {saveSuccess && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-1 text-sm text-accent"
                  >
                    <IoCheckmarkCircle size={16} />
                    Saved!
                  </motion.span>
                )}
              </div>
              <motion.button
                type="submit"
                disabled={isSubmitting || !isDirty}
                whileTap={{ scale: 0.97 }}
                className="btn-primary min-w-[120px]"
              >
                {isSubmitting ? <Spinner size="sm" /> : 'Save Changes'}
              </motion.button>
            </div>
          </div>
        </form>

        {/* ── Security note ────────────────────────────────── */}
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-primary-50 dark:bg-dark-card border border-primary-100 dark:border-dark-border">
          <IoShieldCheckmarkOutline className="text-primary mt-0.5 flex-shrink-0" size={18} />
          <div>
            <p className="text-sm font-medium text-primary dark:text-primary-300">
              Your data is secure
            </p>
            <p className="text-xs text-gray-500 dark:text-dark-subtle mt-0.5">
              Passwords are hashed with bcrypt. Your session is protected by JWT tokens.
            </p>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
