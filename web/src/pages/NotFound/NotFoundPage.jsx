// ─────────────────────────────────────────────────────────────
//  NotFoundPage — 404 / unknown route
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion }      from 'framer-motion';
import { IoChatbubblesSharp, IoHomeOutline, IoArrowBackOutline } from 'react-icons/io5';
import { pageVariants } from '@/utils/animations';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen flex flex-col items-center justify-center bg-surface dark:bg-dark-bg px-4"
    >
      {/* Animated floating logo */}
      <motion.div
        animate={{ y: [0, -16, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="w-24 h-24 rounded-3xl bg-gradient-brand flex items-center justify-center shadow-glow mb-8"
      >
        <IoChatbubblesSharp className="text-white" size={44} />
      </motion.div>

      {/* Error code */}
      <motion.h1
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
        className="text-[96px] font-black leading-none text-gradient mb-2 select-none"
      >
        404
      </motion.h1>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center space-y-2 mb-8"
      >
        <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">
          Page not found
        </h2>
        <p className="text-sm text-gray-500 dark:text-dark-subtle max-w-xs">
          The page you're looking for doesn't exist or has been moved.
        </p>
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex gap-3"
      >
        <button
          onClick={() => navigate(-1)}
          className="btn-secondary gap-2"
        >
          <IoArrowBackOutline size={16} />
          Go back
        </button>
        <button
          onClick={() => navigate('/', { replace: true })}
          className="btn-primary gap-2"
        >
          <IoHomeOutline size={16} />
          Home
        </button>
      </motion.div>
    </motion.div>
  );
}
