// ─────────────────────────────────────────────────────────────
//  Badge  — unread count pill, status chip, or label tag
//
//  Props:
//    count?    – number to display (hidden when 0)
//    variant?  – 'primary' | 'accent' | 'danger' | 'muted'
//    size?     – 'sm' | 'md'
//    pulse?    – animate a soft pulse ring (for alerts)
//    children? – used instead of count when provided
// ─────────────────────────────────────────────────────────────
import React from 'react';

const VARIANTS = {
  primary: 'bg-primary text-white',
  accent:  'bg-accent  text-white',
  danger:  'bg-red-500  text-white',
  muted:   'bg-gray-200 text-gray-600 dark:bg-dark-muted dark:text-dark-subtle',
};

const SIZES = {
  sm: 'min-w-[1.1rem] h-[1.1rem] text-[10px] px-1',
  md: 'min-w-[1.3rem] h-[1.3rem] text-xs     px-1.5',
};

export default function Badge({
  count,
  variant = 'primary',
  size = 'md',
  pulse = false,
  children,
}) {
  // Hide if count is 0 and no children
  if (count === 0 && !children) return null;

  const display = children ?? (count > 99 ? '99+' : count);

  return (
    <span className="relative inline-flex items-center justify-center">
      {pulse && (
        <span
          className={`absolute inline-flex rounded-full opacity-75 animate-pulse-ring ${VARIANTS[variant]}`}
          style={{ width: '100%', height: '100%' }}
          aria-hidden
        />
      )}
      <span
        className={`
          relative inline-flex items-center justify-center
          rounded-full font-semibold leading-none
          ${VARIANTS[variant]}
          ${SIZES[size]}
        `}
        aria-label={count !== undefined ? `${count} unread` : undefined}
      >
        {display}
      </span>
    </span>
  );
}
