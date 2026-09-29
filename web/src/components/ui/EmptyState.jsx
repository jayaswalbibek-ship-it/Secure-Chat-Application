// ─────────────────────────────────────────────────────────────
//  EmptyState  — illustrated placeholder for empty lists/views
//
//  Props:
//    icon?        – React node (emoji or icon)
//    title        – heading text
//    description? – supporting text
//    action?      – { label, onClick } for a CTA button
//    size?        – 'sm' | 'md' | 'lg'
//    className?
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { motion } from 'framer-motion';
import { fadeVariants } from '@/utils/animations';

const SIZES = {
  sm: { icon: 'text-4xl', title: 'text-sm font-semibold', desc: 'text-xs' },
  md: { icon: 'text-5xl', title: 'text-base font-semibold', desc: 'text-sm' },
  lg: { icon: 'text-6xl', title: 'text-lg font-semibold',  desc: 'text-sm' },
};

export default function EmptyState({
  icon = '💬',
  title,
  description,
  action,
  size = 'md',
  className = '',
}) {
  const s = SIZES[size];

  return (
    <motion.div
      variants={fadeVariants}
      initial="initial"
      animate="animate"
      className={`flex flex-col items-center justify-center text-center gap-3 p-8 ${className}`}
    >
      {icon && (
        <div className={`${s.icon} select-none animate-bounce-subtle`}>
          {typeof icon === 'string' ? icon : icon}
        </div>
      )}

      {title && (
        <p className={`${s.title} text-gray-700 dark:text-dark-text`}>
          {title}
        </p>
      )}

      {description && (
        <p className={`${s.desc} text-gray-400 dark:text-dark-subtle max-w-xs`}>
          {description}
        </p>
      )}

      {action && (
        <button
          onClick={action.onClick}
          className="btn-primary mt-2"
        >
          {action.label}
        </button>
      )}
    </motion.div>
  );
}
