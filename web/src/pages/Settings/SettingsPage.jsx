// ─────────────────────────────────────────────────────────────
//  SettingsPage
//
//  Sections:
//    • Appearance  — dark / light mode toggle
//    • Notifications — (UI only, no backend needed)
//    • Privacy      — (UI labels)
//    • Account      — logout with confirmation
// ─────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import { useNavigate }     from 'react-router-dom';
import { motion }          from 'framer-motion';
import toast               from 'react-hot-toast';
import {
  IoMoonOutline,
  IoSunnyOutline,
  IoNotificationsOutline,
  IoShieldOutline,
  IoPersonOutline,
  IoLogOutOutline,
  IoChevronForwardOutline,
  IoTrashOutline,
  IoLockClosedOutline,
  IoColorPaletteOutline,
  IoInformationCircleOutline,
  IoCheckmark,
} from 'react-icons/io5';

import { useAuth }  from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { pageVariants } from '@/utils/animations';

// ── Toggle switch ─────────────────────────────────────────────
function Toggle({ checked, onChange, label, id }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      id={id}
      onClick={() => onChange(!checked)}
      className={`
        relative w-11 h-6 rounded-full transition-colors duration-300 flex-shrink-0
        focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
        ${checked ? 'bg-primary' : 'bg-gray-200 dark:bg-dark-muted'}
      `}
    >
      <span
        className={`
          absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm
          transition-transform duration-300
          ${checked ? 'translate-x-5' : 'translate-x-0'}
        `}
      />
    </button>
  );
}

// ── Settings row ──────────────────────────────────────────────
function SettingRow({ icon, label, description, children, onClick, danger }) {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper
      onClick={onClick}
      className={`
        w-full flex items-center gap-4 px-5 py-4
        transition-colors duration-150
        ${onClick
          ? `cursor-pointer ${danger
              ? 'hover:bg-red-50 dark:hover:bg-red-900/20'
              : 'hover:bg-gray-50 dark:hover:bg-dark-surface'}`
          : ''}
      `}
    >
      <div className={`
        w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0
        ${danger
          ? 'bg-red-100 dark:bg-red-900/30 text-red-500'
          : 'bg-primary-50 dark:bg-dark-muted text-primary dark:text-primary-300'}
      `}>
        <span className="text-lg">{icon}</span>
      </div>

      <div className="flex-1 min-w-0 text-left">
        <p className={`text-sm font-medium ${
          danger ? 'text-red-500' : 'text-gray-800 dark:text-dark-text'
        }`}>
          {label}
        </p>
        {description && (
          <p className="text-xs text-gray-400 dark:text-dark-subtle mt-0.5 truncate">
            {description}
          </p>
        )}
      </div>

      {children && <div className="flex-shrink-0">{children}</div>}
      {onClick && !children && (
        <IoChevronForwardOutline
          size={16}
          className={danger ? 'text-red-400' : 'text-gray-400 dark:text-dark-subtle'}
        />
      )}
    </Wrapper>
  );
}

// ── Section card ──────────────────────────────────────────────
function SettingsSection({ title, icon, children }) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center gap-2 px-5 py-3.5 border-b border-gray-100 dark:border-dark-border bg-gray-50 dark:bg-dark-surface">
        <span className="text-gray-500 dark:text-dark-subtle">{icon}</span>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-dark-subtle">
          {title}
        </h2>
      </div>
      <div className="divide-y divide-gray-50 dark:divide-dark-border">
        {children}
      </div>
    </div>
  );
}

// ── Logout confirmation modal ────────────────────────────────
function LogoutConfirm({ onConfirm, onCancel }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1,   opacity: 1 }}
        className="card p-6 max-w-sm w-full space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <IoLogOutOutline className="text-red-500" size={28} />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-dark-text">Sign out?</h3>
            <p className="text-sm text-gray-500 dark:text-dark-subtle mt-1">
              You'll need to sign in again to access your messages.
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          <button onClick={onCancel}  className="btn-secondary flex-1">Cancel</button>
          <button onClick={onConfirm} className="btn-danger    flex-1">Sign out</button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function SettingsPage() {
  const { logout }            = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate              = useNavigate();

  // Local notification / privacy prefs (persisted would need backend)
  const [notifMessages,  setNotifMessages]  = useState(true);
  const [notifSounds,    setNotifSounds]    = useState(true);
  const [readReceipts,   setReadReceipts]   = useState(true);
  const [onlineStatus,   setOnlineStatus]   = useState(true);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    logout();
    toast.success('Signed out');
    navigate('/login', { replace: true });
  };

  return (
    <>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex-1 overflow-y-auto"
      >
        <div className="max-w-xl mx-auto px-4 py-8 space-y-6">

          {/* Title */}
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-text">Settings</h1>
            <p className="text-sm text-gray-500 dark:text-dark-subtle mt-0.5">
              Customise your SecureChat experience
            </p>
          </div>

          {/* ── Appearance ─────────────────────────────────── */}
          <SettingsSection title="Appearance" icon={<IoColorPaletteOutline size={15} />}>
            <SettingRow
              icon={isDark ? <IoMoonOutline /> : <IoSunnyOutline />}
              label="Dark Mode"
              description={isDark ? 'Currently using dark theme' : 'Currently using light theme'}
            >
              <Toggle
                checked={isDark}
                onChange={toggleTheme}
                label="Toggle dark mode"
                id="dark-mode"
              />
            </SettingRow>
          </SettingsSection>

          {/* ── Notifications ──────────────────────────────── */}
          <SettingsSection title="Notifications" icon={<IoNotificationsOutline size={15} />}>
            <SettingRow
              icon={<IoNotificationsOutline />}
              label="Message notifications"
              description="Show a notification for new messages"
            >
              <Toggle
                checked={notifMessages}
                onChange={setNotifMessages}
                label="Message notifications"
                id="notif-msg"
              />
            </SettingRow>
            <SettingRow
              icon={<IoNotificationsOutline />}
              label="Notification sounds"
              description="Play a sound for incoming messages"
            >
              <Toggle
                checked={notifSounds}
                onChange={setNotifSounds}
                label="Notification sounds"
                id="notif-sound"
              />
            </SettingRow>
          </SettingsSection>

          {/* ── Privacy ────────────────────────────────────── */}
          <SettingsSection title="Privacy" icon={<IoShieldOutline size={15} />}>
            <SettingRow
              icon={<IoCheckmark />}
              label="Read receipts"
              description="Let others know when you've read their messages"
            >
              <Toggle
                checked={readReceipts}
                onChange={setReadReceipts}
                label="Read receipts"
                id="read-receipts"
              />
            </SettingRow>
            <SettingRow
              icon={<IoPersonOutline />}
              label="Online status"
              description="Show when you're active in the app"
            >
              <Toggle
                checked={onlineStatus}
                onChange={setOnlineStatus}
                label="Online status"
                id="online-status"
              />
            </SettingRow>
            <SettingRow
              icon={<IoLockClosedOutline />}
              label="End-to-end encryption"
              description="All messages secured with JWT + bcrypt"
            >
              <span className="text-xs font-semibold text-accent bg-accent/10 px-2.5 py-1 rounded-full">
                Active
              </span>
            </SettingRow>
          </SettingsSection>

          {/* ── Account ────────────────────────────────────── */}
          <SettingsSection title="Account" icon={<IoPersonOutline size={15} />}>
            <SettingRow
              icon={<IoPersonOutline />}
              label="Edit Profile"
              description="Update your name, bio, and avatar"
              onClick={() => navigate('/profile')}
            />
            <SettingRow
              icon={<IoLogOutOutline />}
              label="Sign out"
              description="Sign out of your account on this device"
              onClick={() => setShowLogoutConfirm(true)}
              danger
            />
          </SettingsSection>

          {/* ── About ──────────────────────────────────────── */}
          <SettingsSection title="About" icon={<IoInformationCircleOutline size={15} />}>
            <SettingRow
              icon={<IoInformationCircleOutline />}
              label="SecureChat"
              description="Final Year BCA Project · Cyber Security & Cloud Computing"
            >
              <span className="text-xs text-gray-400 dark:text-dark-subtle">v1.0.0</span>
            </SettingRow>
          </SettingsSection>

        </div>
      </motion.div>

      {/* Logout confirmation */}
      {showLogoutConfirm && (
        <LogoutConfirm
          onConfirm={handleLogout}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}
    </>
  );
}
