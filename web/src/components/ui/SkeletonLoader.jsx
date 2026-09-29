// ─────────────────────────────────────────────────────────────
//  SkeletonLoader  — shimmer placeholders while data loads
//
//  Exports:
//    <SkeletonLine />          – single line of text
//    <SkeletonAvatar />        – circular avatar placeholder
//    <SkeletonChatCard />      – chat list row skeleton
//    <SkeletonMessage />       – message bubble skeleton
//    <SkeletonChatList />      – full list (n rows)
// ─────────────────────────────────────────────────────────────
import React from 'react';

/** Single line skeleton */
export function SkeletonLine({ width = 'w-full', height = 'h-3', className = '' }) {
  return <div className={`skeleton rounded-full ${width} ${height} ${className}`} />;
}

/** Circular avatar skeleton */
export function SkeletonAvatar({ size = 'w-10 h-10' }) {
  return <div className={`skeleton rounded-full flex-shrink-0 ${size}`} />;
}

/** One chat-list row */
export function SkeletonChatCard() {
  return (
    <div className="flex items-center gap-3 px-3 py-3 rounded-xl">
      <SkeletonAvatar />
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <SkeletonLine width="w-28" height="h-3" />
          <SkeletonLine width="w-10" height="h-2.5" />
        </div>
        <SkeletonLine width="w-40" height="h-2.5" />
      </div>
    </div>
  );
}

/** One message bubble skeleton */
export function SkeletonMessage({ align = 'left' }) {
  const isRight = align === 'right';
  return (
    <div className={`flex items-end gap-2 ${isRight ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isRight && <SkeletonAvatar size="w-8 h-8" />}
      <div className={`flex flex-col gap-1.5 ${isRight ? 'items-end' : 'items-start'}`}>
        <div className="skeleton rounded-2xl w-48 h-10" />
        <SkeletonLine width="w-12" height="h-2" />
      </div>
    </div>
  );
}

/** Full chat list (default 6 rows) */
export function SkeletonChatList({ count = 6 }) {
  return (
    <div className="space-y-1 p-2">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonChatCard key={i} />
      ))}
    </div>
  );
}

/** Full message pane skeleton */
export function SkeletonMessages({ count = 8 }) {
  const aligns = ['left', 'right', 'left', 'left', 'right', 'left', 'right', 'left'];
  return (
    <div className="flex flex-col gap-4 p-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonMessage key={i} align={aligns[i % aligns.length]} />
      ))}
    </div>
  );
}

// Default export for convenience
export default function SkeletonLoader({ variant = 'chat-list', count }) {
  if (variant === 'chat-list') return <SkeletonChatList count={count} />;
  if (variant === 'messages')  return <SkeletonMessages count={count} />;
  return <SkeletonChatList count={count} />;
}
