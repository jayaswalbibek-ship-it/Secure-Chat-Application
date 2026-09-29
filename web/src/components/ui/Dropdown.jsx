// ─────────────────────────────────────────────────────────────
//  Dropdown  — floating menu anchored to a trigger element
//
//  Props:
//    trigger    – JSX for the trigger button/element
//    items      – [{ label, icon?, onClick, danger?, divider? }]
//    align?     – 'left' | 'right'  (default 'right')
//    className? – extra class on the menu panel
// ─────────────────────────────────────────────────────────────
import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useClickOutside } from '@/hooks/useClickOutside';
import { dropdownVariants } from '@/utils/animations';

export default function Dropdown({ trigger, items = [], align = 'right', className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useClickOutside(ref, () => setOpen(false), open);

  const toggle = () => setOpen((v) => !v);
  const close  = () => setOpen(false);

  const alignClass = align === 'left' ? 'left-0' : 'right-0';

  return (
    <div ref={ref} className="relative inline-block">
      {/* Trigger — clone it with onClick injected */}
      <div onClick={toggle} className="cursor-pointer">
        {trigger}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            key="dropdown"
            variants={dropdownVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className={`
              absolute z-60 mt-2 min-w-[160px]
              bg-white dark:bg-dark-card
              border border-gray-100 dark:border-dark-border
              rounded-2xl shadow-card-lg
              py-1.5 overflow-hidden
              ${alignClass}
              ${className}
            `}
            role="menu"
          >
            {items.map((item, i) => {
              // Divider
              if (item.divider) {
                return <div key={`div-${i}`} className="my-1 border-t border-gray-100 dark:border-dark-border" />;
              }

              return (
                <button
                  key={i}
                  role="menuitem"
                  onClick={() => { item.onClick?.(); close(); }}
                  className={`
                    w-full flex items-center gap-3
                    px-4 py-2.5 text-sm text-left
                    transition-colors duration-150
                    ${item.danger
                      ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                      : 'text-gray-700 dark:text-dark-text hover:bg-gray-50 dark:hover:bg-dark-surface'}
                  `}
                >
                  {item.icon && (
                    <span className="flex-shrink-0 text-base opacity-70">{item.icon}</span>
                  )}
                  {item.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
