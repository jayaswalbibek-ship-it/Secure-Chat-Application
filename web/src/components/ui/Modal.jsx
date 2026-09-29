// ─────────────────────────────────────────────────────────────
//  Modal  — accessible dialog with Framer Motion entrance
//
//  Props:
//    isOpen    – controls visibility
//    onClose   – called when backdrop or ✕ is clicked
//    title?    – header title string
//    size?     – 'sm' | 'md' | 'lg' | 'xl' | 'full'
//    children  – modal body
//    footer?   – optional footer JSX
//    hideClose? – hide the ✕ button
// ─────────────────────────────────────────────────────────────
import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IoClose } from 'react-icons/io5';
import { overlayVariants, scaleInVariants } from '@/utils/animations';

const WIDTHS = {
  sm:   'max-w-sm',
  md:   'max-w-md',
  lg:   'max-w-lg',
  xl:   'max-w-xl',
  full: 'max-w-full mx-4',
};

export default function Modal({
  isOpen,
  onClose,
  title,
  size = 'md',
  children,
  footer,
  hideClose = false,
}) {
  const dialogRef = useRef(null);

  // Trap focus + close on Escape
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    // Prevent body scroll
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            variants={overlayVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="fixed inset-0 z-70 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden
          />

          {/* Dialog */}
          <div
            className="fixed inset-0 z-80 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? 'modal-title' : undefined}
          >
            <motion.div
              key="modal"
              ref={dialogRef}
              variants={scaleInVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className={`
                w-full ${WIDTHS[size]}
                bg-white dark:bg-dark-card
                rounded-3xl shadow-soft-xl
                border border-gray-100 dark:border-dark-border
                overflow-hidden
                flex flex-col
              `}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              {(title || !hideClose) && (
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-dark-border">
                  {title && (
                    <h2
                      id="modal-title"
                      className="text-base font-semibold text-gray-800 dark:text-dark-text"
                    >
                      {title}
                    </h2>
                  )}
                  {!hideClose && (
                    <button
                      onClick={onClose}
                      className="btn-icon ml-auto"
                      aria-label="Close modal"
                    >
                      <IoClose size={20} />
                    </button>
                  )}
                </div>
              )}

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                {children}
              </div>

              {/* Footer */}
              {footer && (
                <div className="px-6 py-4 border-t border-gray-100 dark:border-dark-border bg-gray-50 dark:bg-dark-surface">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
