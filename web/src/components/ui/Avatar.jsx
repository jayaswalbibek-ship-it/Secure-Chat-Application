// ─────────────────────────────────────────────────────────────
//  Avatar
//  Shows a user's profile picture or a coloured initials fallback.
//  Supports an optional online-status dot.
//
//  Props:
//    src?       – image URL
//    name       – display name (used for initials + alt text)
//    userId?    – used to pick a deterministic colour
//    size?      – 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'  (default 'md')
//    online?    – show green online dot
//    className? – extra classes on the outer wrapper
//    onClick?   – click handler
// ─────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { getInitials, getAvatarColor, getFileUrl } from '@/utils/helpers';

const SIZES = {
  xs:  { outer: 'w-6 h-6',   text: 'text-[10px]', dot: 'w-1.5 h-1.5 border' },
  sm:  { outer: 'w-8 h-8',   text: 'text-xs',     dot: 'w-2 h-2 border' },
  md:  { outer: 'w-10 h-10', text: 'text-sm',      dot: 'w-2.5 h-2.5 border-2' },
  lg:  { outer: 'w-12 h-12', text: 'text-base',    dot: 'w-3 h-3 border-2' },
  xl:  { outer: 'w-16 h-16', text: 'text-xl',      dot: 'w-3.5 h-3.5 border-2' },
  '2xl': { outer: 'w-20 h-20', text: 'text-2xl',   dot: 'w-4 h-4 border-2' },
};

export default function Avatar({
  src,
  name = '',
  userId = '',
  size = 'md',
  online = false,
  className = '',
  onClick,
}) {
  const [imgError, setImgError] = useState(false);
  const { outer, text, dot } = SIZES[size] || SIZES.md;

  const initials   = getInitials(name);
  const colorClass = getAvatarColor(userId || name);
  const imageUrl   = src ? getFileUrl(src) : '';
  const showImage  = imageUrl && !imgError;

  return (
    <div
      className={`relative inline-flex flex-shrink-0 select-none ${onClick ? 'cursor-pointer' : ''} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      aria-label={name ? `${name}'s avatar` : 'Avatar'}
    >
      {/* Avatar circle */}
      <div
        className={`
          ${outer} rounded-full overflow-hidden
          flex items-center justify-center
          font-semibold text-white
          transition-transform duration-200
          ${onClick ? 'hover:scale-105' : ''}
          ${showImage ? '' : colorClass}
        `}
      >
        {showImage ? (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className={text}>{initials || '?'}</span>
        )}
      </div>

      {/* Online dot */}
      {online && (
        <span
          className={`
            absolute bottom-0 right-0 rounded-full
            bg-accent border-white dark:border-dark-card
            ${dot}
          `}
          aria-label="Online"
        />
      )}
    </div>
  );
}
