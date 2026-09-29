// ─────────────────────────────────────────────────────────────
//  AuthLayout  — shared wrapper for Login and Register pages.
//  Renders the animated gradient background, floating blobs,
//  and the centred card column.
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoChatbubblesSharp } from 'react-icons/io5';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex bg-gradient-auth relative overflow-hidden">

      {/* ── Decorative blobs ─────────────────────────────────── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
        {/* Top-left blob */}
        <motion.div
          animate={{ scale: [1, 1.15, 1], rotate: [0, 15, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-white/10 blur-3xl"
        />
        {/* Bottom-right blob */}
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, -20, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 4 }}
          className="absolute -bottom-40 -right-40 w-[28rem] h-[28rem] rounded-full bg-accent/20 blur-3xl"
        />
        {/* Centre-right blob */}
        <motion.div
          animate={{ y: [0, -30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute top-1/2 right-1/4 w-64 h-64 rounded-full bg-secondary/20 blur-2xl"
        />
      </div>

      {/* ── Left branding panel (desktop only) ───────────────── */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 p-12 relative z-10">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
            <IoChatbubblesSharp className="text-white" size={22} />
          </div>
          <span className="text-white font-bold text-xl tracking-tight">SecureChat</span>
        </div>

        {/* Hero copy */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h1 className="text-5xl font-bold text-white leading-tight">
              Private.<br />
              Encrypted.<br />
              <span className="text-accent-300">Yours.</span>
            </h1>
            <p className="mt-4 text-white/70 text-lg max-w-sm leading-relaxed">
              End-to-end secured messaging with real-time delivery,
              file sharing, and group chats — all in one place.
            </p>
          </motion.div>

          {/* Feature chips */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
            className="flex flex-wrap gap-2"
          >
            {['🔐 End-to-End Encrypted', '⚡ Real-Time', '📎 File Sharing', '👥 Group Chats'].map((f) => (
              <span
                key={f}
                className="px-3 py-1.5 rounded-full text-sm text-white/90 bg-white/15 backdrop-blur-sm border border-white/20"
              >
                {f}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Footer note */}
        <p className="text-white/40 text-xs">
          © {new Date().getFullYear()} SecureChat · Final Year BCA Project
        </p>
      </div>

      {/* ── Right card column ─────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8 relative z-10">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center justify-center gap-2 mb-8">
            <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
              <IoChatbubblesSharp className="text-white" size={18} />
            </div>
            <span className="text-white font-bold text-lg">SecureChat</span>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
