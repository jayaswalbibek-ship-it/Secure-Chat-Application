// ─────────────────────────────────────────────────────────────
//  RegisterPage
//  • Username / email / password / confirm-password
//  • Live password strength meter
//  • Avatar upload preview (uploads immediately on select)
//  • React Hook Form + Zod validation
//  • Animated success → redirect to home
// ─────────────────────────────────────────────────────────────
import React, { useRef, useState } from 'react';
import { Link, useNavigate }       from 'react-router-dom';
import { useForm }                 from 'react-hook-form';
import { zodResolver }             from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import toast                       from 'react-hot-toast';
import {
  IoPersonOutline,
  IoMailOutline,
  IoLockClosedOutline,
  IoEyeOutline,
  IoEyeOffOutline,
  IoCameraOutline,
  IoArrowForward,
  IoCheckmarkCircle,
} from 'react-icons/io5';

import AuthLayout            from '@/components/layout/AuthLayout';
import InputField            from '@/components/ui/InputField';
import Avatar                from '@/components/ui/Avatar';
import { Spinner }           from '@/components/ui/Loader';
import { useAuth }           from '@/context/AuthContext';
import { registerSchema, getPasswordStrength } from '@/utils/validators';
import { authCardVariants }  from '@/utils/animations';
import uploadService         from '@/services/uploadService';
import userService           from '@/services/userService';

export default function RegisterPage() {
  const { register: authRegister, login } = useAuth();
  const navigate = useNavigate();

  const [showPwd,        setShowPwd]        = useState(false);
  const [showConfirm,    setShowConfirm]    = useState(false);
  const [avatarUrl,      setAvatarUrl]      = useState('');
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [success,        setSuccess]        = useState(false);
  const [watchedPwd,     setWatchedPwd]     = useState('');
  const fileInputRef = useRef(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { username: '', email: '', password: '', confirmPassword: '' },
  });

  // Watch password for strength meter
  const passwordValue = watch('password', '');
  const strength = getPasswordStrength(passwordValue);

  // ── Avatar upload ────────────────────────────────────────────
  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Local preview immediately
    const objectUrl = URL.createObjectURL(file);
    setAvatarUrl(objectUrl);
    setAvatarUploading(true);

    try {
      const data = await uploadService.uploadFile(file);
      // Store the server URL; revoke the object URL
      URL.revokeObjectURL(objectUrl);
      setAvatarUrl(data.file.url);
    } catch {
      toast.error('Avatar upload failed');
      setAvatarUrl('');
    } finally {
      setAvatarUploading(false);
    }
  };

  // ── Submit ───────────────────────────────────────────────────
  const onSubmit = async ({ username, email, password }) => {
    try {
      await authRegister(username, email, password);

      // Attach uploaded avatar if we have one
      if (avatarUrl && avatarUrl.startsWith('/uploads')) {
        await userService.updateProfile({ profilePic: avatarUrl });
      }

      setSuccess(true);
      toast.success('Account created! Welcome to SecureChat 🎉');
      setTimeout(() => navigate('/', { replace: true }), 1000);
    } catch (err) {
      toast.error(err.message || 'Registration failed. Please try again.');
    }
  };

  return (
    <AuthLayout>
      <motion.div
        variants={authCardVariants}
        initial="initial"
        animate="animate"
        className="card p-8 space-y-5"
      >
        {/* Success overlay */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white dark:bg-dark-card rounded-3xl"
            >
              <IoCheckmarkCircle className="text-accent" size={64} />
              <p className="mt-4 text-lg font-semibold text-gray-800 dark:text-dark-text">
                Account created!
              </p>
              <p className="text-sm text-gray-500 dark:text-dark-subtle mt-1">
                Redirecting you to SecureChat…
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="text-center space-y-1">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-dark-text">
            Create account
          </h2>
          <p className="text-sm text-gray-500 dark:text-dark-subtle">
            Join SecureChat — it's free
          </p>
        </div>

        {/* Avatar picker */}
        <div className="flex justify-center">
          <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
            <Avatar
              src={avatarUrl}
              name="New User"
              size="xl"
              className="ring-4 ring-primary-100 dark:ring-dark-border"
            />
            {/* Camera overlay */}
            <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              {avatarUploading
                ? <Spinner size="sm" />
                : <IoCameraOutline className="text-white" size={22} />
              }
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
              aria-label="Upload profile picture"
            />
          </div>
        </div>
        <p className="text-center text-xs text-gray-400 dark:text-dark-subtle -mt-2">
          Click to upload a profile photo (optional)
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <InputField
            label="Username"
            type="text"
            placeholder="john_doe"
            autoComplete="username"
            leftIcon={<IoPersonOutline size={16} />}
            error={errors.username?.message}
            {...register('username')}
          />

          <InputField
            label="Email address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            leftIcon={<IoMailOutline size={16} />}
            error={errors.email?.message}
            {...register('email')}
          />

          {/* Password + strength meter */}
          <div className="space-y-1.5">
            <InputField
              label="Password"
              type={showPwd ? 'text' : 'password'}
              placeholder="Min. 6 characters"
              autoComplete="new-password"
              leftIcon={<IoLockClosedOutline size={16} />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="hover:text-primary transition-colors"
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPwd ? <IoEyeOffOutline size={16} /> : <IoEyeOutline size={16} />}
                </button>
              }
              error={errors.password?.message}
              {...register('password')}
            />

            {/* Strength bar — only show when user has typed something */}
            {passwordValue && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-1"
              >
                <div className="flex gap-1 h-1.5">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`flex-1 rounded-full transition-all duration-300 ${
                        strength.score >= level
                          ? strength.color
                          : 'bg-gray-200 dark:bg-dark-muted'
                      }`}
                    />
                  ))}
                </div>
                {strength.label && (
                  <p className={`text-xs font-medium ${
                    strength.score <= 1 ? 'text-red-400'
                    : strength.score === 2 ? 'text-amber-400'
                    : strength.score === 3 ? 'text-yellow-500'
                    : 'text-accent'
                  }`}>
                    {strength.label}
                  </p>
                )}
              </motion.div>
            )}
          </div>

          <InputField
            label="Confirm password"
            type={showConfirm ? 'text' : 'password'}
            placeholder="Repeat password"
            autoComplete="new-password"
            leftIcon={<IoLockClosedOutline size={16} />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="hover:text-primary transition-colors"
                aria-label={showConfirm ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showConfirm ? <IoEyeOffOutline size={16} /> : <IoEyeOutline size={16} />}
              </button>
            }
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={isSubmitting || avatarUploading}
            whileTap={{ scale: 0.98 }}
            className="btn-primary w-full h-11 text-base mt-2"
          >
            {isSubmitting ? (
              <Spinner size="sm" />
            ) : (
              <>
                Create account
                <IoArrowForward size={18} />
              </>
            )}
          </motion.button>
        </form>

        {/* Login link */}
        <p className="text-center text-sm text-gray-500 dark:text-dark-subtle">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-primary hover:text-primary-600 transition-colors"
          >
            Sign in
          </Link>
        </p>
      </motion.div>
    </AuthLayout>
  );
}
