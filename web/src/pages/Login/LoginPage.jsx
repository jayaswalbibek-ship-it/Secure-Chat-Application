// ─────────────────────────────────────────────────────────────
//  LoginPage
//  • React Hook Form + Zod validation
//  • JWT stored via AuthContext.login()
//  • Animated card entrance (Framer Motion)
//  • Toast on error
//  • "Remember me" — no extra backend call needed, token already
//    persists in localStorage by default
// ─────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  IoMailOutline,
  IoLockClosedOutline,
  IoEyeOutline,
  IoEyeOffOutline,
  IoArrowForward,
} from 'react-icons/io5';

import AuthLayout          from '@/components/layout/AuthLayout';
import InputField          from '@/components/ui/InputField';
import { Spinner }         from '@/components/ui/Loader';
import { useAuth }         from '@/context/AuthContext';
import { loginSchema }     from '@/utils/validators';
import { authCardVariants } from '@/utils/animations';

export default function LoginPage() {
  const { login }    = useAuth();
  const navigate     = useNavigate();
  const location     = useLocation();
  const [showPwd, setShowPwd] = useState(false);

  // Redirect back to where the user tried to go, or home
  const from = location.state?.from?.pathname || '/';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const onSubmit = async ({ email, password }) => {
    try {
      await login(email, password);
      toast.success('Welcome back! 👋');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.message || 'Login failed. Please try again.');
    }
  };

  return (
    <AuthLayout>
      <motion.div
        variants={authCardVariants}
        initial="initial"
        animate="animate"
        className="card p-8 space-y-6"
      >
        {/* Header */}
        <div className="space-y-1 text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-dark-text">
            Welcome back
          </h2>
          <p className="text-sm text-gray-500 dark:text-dark-subtle">
            Sign in to continue to SecureChat
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <InputField
            label="Email address"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            leftIcon={<IoMailOutline size={16} />}
            error={errors.email?.message}
            {...register('email')}
          />

          <InputField
            label="Password"
            type={showPwd ? 'text' : 'password'}
            placeholder="••••••••"
            autoComplete="current-password"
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

          {/* Remember me + Forgot */}
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                className="w-4 h-4 rounded accent-primary"
                {...register('rememberMe')}
              />
              <span className="text-sm text-gray-600 dark:text-dark-subtle">Remember me</span>
            </label>
            <Link
              to="/forgot-password"
              className="text-sm text-primary hover:text-primary-600 font-medium transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          {/* Submit */}
          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileTap={{ scale: 0.98 }}
            className="btn-primary w-full h-11 text-base mt-2"
          >
            {isSubmitting ? (
              <Spinner size="sm" />
            ) : (
              <>
                Sign in
                <IoArrowForward size={18} />
              </>
            )}
          </motion.button>
        </form>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200 dark:border-dark-border" />
          </div>
          <div className="relative flex justify-center text-xs text-gray-400 dark:text-dark-subtle">
            <span className="bg-white dark:bg-dark-card px-3">New to SecureChat?</span>
          </div>
        </div>

        {/* Register link */}
        <Link
          to="/register"
          className="btn-secondary w-full h-10 text-sm flex items-center justify-center"
        >
          Create a free account
        </Link>
      </motion.div>
    </AuthLayout>
  );
}
