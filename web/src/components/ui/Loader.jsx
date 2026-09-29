// ─────────────────────────────────────────────────────────────
//  Loader  — spinner variants used across the app
//
//  <Loader />               – inline spinner (default md)
//  <Loader size="lg" />     – larger spinner
//  <Loader fullscreen />    – centred over the full viewport
//  <Loader overlay />       – semi-transparent overlay + spinner
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { motion } from 'framer-motion';

const SIZES = {
  xs: 'w-4 h-4 border-2',
  sm: 'w-5 h-5 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-[3px]',
  xl: 'w-16 h-16 border-4',
};

/** Primary branded spinner */
function Spinner({ size = 'md', className = '' }) {
  return (
    <div
      className={`
        rounded-full
        border-primary-200 border-t-primary
        dark:border-dark-muted dark:border-t-primary-400
        animate-spin
        ${SIZES[size]}
        ${className}
      `}
      role="status"
      aria-label="Loading"
    />
  );
}

export default function Loader({ size = 'md', fullscreen = false, overlay = false, text = '' }) {
  if (fullscreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-surface dark:bg-dark-bg">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center gap-4"
        >
          {/* Brand logo mark */}
          <div className="w-16 h-16 rounded-2xl bg-gradient-brand flex items-center justify-center shadow-glow">
            <span className="text-white text-2xl font-bold">S</span>
          </div>
          <Spinner size="lg" />
          {text && <p className="text-sm text-gray-500 dark:text-dark-subtle">{text}</p>}
        </motion.div>
      </div>
    );
  }

  if (overlay) {
    return (
      <div className="absolute inset-0 z-40 flex items-center justify-center rounded-inherit bg-white/60 dark:bg-dark-bg/60 backdrop-blur-sm">
        <Spinner size={size} />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-2">
      <Spinner size={size} />
      {text && <span className="text-sm text-gray-500 dark:text-dark-subtle">{text}</span>}
    </div>
  );
}

// Named export so other files can do: import { Spinner } from '@/components/ui/Loader'
export { Spinner };
