// ─────────────────────────────────────────────────────────────
//  Zod validation schemas — shared across auth forms
// ─────────────────────────────────────────────────────────────
import { z } from 'zod';

// ── Auth schemas ──────────────────────────────────────────────

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export const registerSchema = z
  .object({
    username: z
      .string()
      .min(1, 'Username is required')
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username cannot exceed 30 characters')
      .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers and underscores are allowed'),
    email: z
      .string()
      .min(1, 'Email is required')
      .email('Enter a valid email address'),
    password: z
      .string()
      .min(1, 'Password is required')
      .min(6, 'Password must be at least 6 characters')
      .max(72, 'Password cannot exceed 72 characters'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

// ── Profile update schema ─────────────────────────────────────

export const profileSchema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username cannot exceed 30 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers and underscores are allowed'),
  bio: z
    .string()
    .max(150, 'Bio cannot exceed 150 characters')
    .optional(),
});

// ── Password strength helper ──────────────────────────────────

/**
 * Returns a score 0-4 and a label for password strength.
 * Used in the registration form's strength meter.
 */
export function getPasswordStrength(password = '') {
  if (!password) return { score: 0, label: '', color: '' };

  let score = 0;
  if (password.length >= 8)              score++;
  if (password.length >= 12)             score++;
  if (/[A-Z]/.test(password))            score++;
  if (/[0-9]/.test(password))            score++;
  if (/[^A-Za-z0-9]/.test(password))     score++;

  // Clamp to 0-4
  score = Math.min(score, 4);

  const levels = [
    { label: '',         color: 'bg-gray-200 dark:bg-dark-muted' },
    { label: 'Weak',     color: 'bg-red-400'    },
    { label: 'Fair',     color: 'bg-amber-400'  },
    { label: 'Good',     color: 'bg-yellow-400' },
    { label: 'Strong',   color: 'bg-accent'     },
  ];

  return { score, ...levels[score] };
}
