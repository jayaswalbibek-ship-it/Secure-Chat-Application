// ─────────────────────────────────────────────────────────────
//  InputField  — form input with label, error message, and
//                optional left/right icon slots.
//                Designed to work with react-hook-form.
//
//  Props:
//    label?       – visible label text
//    error?       – error string from RHF fieldState
//    leftIcon?    – icon node placed inside the left of the input
//    rightIcon?   – icon node placed inside the right
//    type?        – input type (default 'text')
//    className?
//    ...rest      – forwarded to <input>
// ─────────────────────────────────────────────────────────────
import React, { forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const InputField = forwardRef(function InputField(
  { label, error, leftIcon, rightIcon, type = 'text', className = '', ...rest },
  ref,
) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-gray-700 dark:text-dark-text">
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-3 text-gray-400 dark:text-dark-subtle pointer-events-none">
            {leftIcon}
          </span>
        )}

        <input
          ref={ref}
          type={type}
          className={`
            input
            ${leftIcon  ? 'pl-10' : ''}
            ${rightIcon ? 'pr-10' : ''}
            ${error ? 'input-error' : ''}
          `}
          aria-invalid={!!error}
          aria-describedby={error ? `${rest.name}-error` : undefined}
          {...rest}
        />

        {rightIcon && (
          <span className="absolute right-3 text-gray-400 dark:text-dark-subtle">
            {rightIcon}
          </span>
        )}
      </div>

      {/* Animated error message */}
      <AnimatePresence mode="wait">
        {error && (
          <motion.p
            key="error"
            id={`${rest.name}-error`}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="text-xs text-red-500 font-medium"
            role="alert"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
});

export default InputField;
