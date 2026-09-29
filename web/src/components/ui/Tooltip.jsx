// ─────────────────────────────────────────────────────────────
//  Tooltip  — hover label anchored to a child element
//
//  Props:
//    content    – string displayed in the tooltip
//    position?  – 'top' | 'bottom' | 'left' | 'right'
//    children   – the element to anchor to
// ─────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const POSITIONS = {
  top:    'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full  left-1/2 -translate-x-1/2 mt-2',
  left:   'right-full top-1/2 -translate-y-1/2 mr-2',
  right:  'left-full  top-1/2 -translate-y-1/2 ml-2',
};

export default function Tooltip({ content, position = 'top', children }) {
  const [visible, setVisible] = useState(false);

  if (!content) return children;

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}

      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.12 }}
            className={`
              absolute z-100 pointer-events-none
              whitespace-nowrap px-2.5 py-1.5
              text-xs font-medium text-white
              bg-gray-800 dark:bg-dark-muted
              rounded-lg shadow-sm
              ${POSITIONS[position]}
            `}
            role="tooltip"
          >
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
