// ─────────────────────────────────────────────────────────────
//  NavRail — the narrow icon sidebar (64px wide)
//
//  Contains:
//    • Brand logo
//    • Navigation icons (Chats, Profile, Settings)
//    • Unread badge on Chats icon
//    • User avatar with online dot + profile dropdown
//    • Dark-mode toggle at the bottom
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion }               from 'framer-motion';
import toast                    from 'react-hot-toast';
import {
  IoChatbubblesSharp,
  IoChatbubblesOutline,
  IoPersonCircleSharp,
  IoPersonCircleOutline,
  IoSettingsSharp,
  IoSettingsOutline,
  IoMoonOutline,
  IoSunnyOutline,
  IoLogOutOutline,
  IoMenuOutline,
} from 'react-icons/io5';

import Avatar   from '@/components/ui/Avatar';
import Badge    from '@/components/ui/Badge';
import Tooltip  from '@/components/ui/Tooltip';
import Dropdown from '@/components/ui/Dropdown';
import { useAuth }   from '@/context/AuthContext';
import { useTheme }  from '@/context/ThemeContext';
import { useChat }   from '@/context/ChatContext';
import { useSocket } from '@/context/SocketContext';

/** One nav icon button */
function NavItem({ to, icon, activeIcon, label, badge }) {
  return (
    <Tooltip content={label} position="right">
      <NavLink
        to={to}
        end={to === '/'}
        className={({ isActive }) =>
          `relative flex items-center justify-center w-11 h-11 rounded-xl
           transition-all duration-200 group
           ${isActive
             ? 'bg-primary text-white shadow-soft'
             : 'text-gray-500 dark:text-dark-subtle hover:bg-primary-50 hover:text-primary dark:hover:bg-dark-card dark:hover:text-primary-300'
           }`
        }
        aria-label={label}
      >
        {({ isActive }) => (
          <>
            <span className="text-xl">{isActive ? activeIcon : icon}</span>
            {badge > 0 && (
              <span className="absolute -top-1 -right-1">
                <Badge count={badge} size="sm" pulse />
              </span>
            )}
          </>
        )}
      </NavLink>
    </Tooltip>
  );
}

export default function NavRail({ onMenuClick }) {
  const { user, logout }   = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { totalUnread }    = useChat();
  const { isConnected }    = useSocket();
  const navigate           = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login', { replace: true });
  };

  const profileMenuItems = [
    {
      label: 'My Profile',
      icon: <IoPersonCircleOutline />,
      onClick: () => navigate('/profile'),
    },
    {
      label: 'Settings',
      icon: <IoSettingsOutline />,
      onClick: () => navigate('/settings'),
    },
    { divider: true },
    {
      label: 'Sign out',
      icon: <IoLogOutOutline />,
      onClick: handleLogout,
      danger: true,
    },
  ];

  return (
    <nav
      className="
        flex flex-col items-center gap-2
        w-16 h-screen flex-shrink-0
        bg-white dark:bg-dark-surface
        border-r border-gray-100 dark:border-dark-border
        py-3 px-2
      "
      aria-label="Main navigation"
    >
      {/* ── Brand logo ─────────────────────────────────────── */}
      <motion.div
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        className="
          w-11 h-11 rounded-2xl bg-gradient-brand
          flex items-center justify-center
          shadow-soft cursor-pointer mb-2 flex-shrink-0
        "
        onClick={() => navigate('/')}
        aria-label="SecureChat home"
      >
        <IoChatbubblesSharp className="text-white" size={22} />
      </motion.div>

      {/* Mobile hamburger (only on small screens) */}
      <button
        className="btn-icon md:hidden mb-1"
        onClick={onMenuClick}
        aria-label="Open chat list"
      >
        <IoMenuOutline size={22} />
      </button>

      {/* ── Nav links ──────────────────────────────────────── */}
      <div className="flex flex-col items-center gap-1.5 flex-1 mt-1">
        <NavItem
          to="/"
          icon={<IoChatbubblesOutline />}
          activeIcon={<IoChatbubblesSharp />}
          label="Chats"
          badge={totalUnread}
        />
        <NavItem
          to="/profile"
          icon={<IoPersonCircleOutline />}
          activeIcon={<IoPersonCircleSharp />}
          label="Profile"
        />
        <NavItem
          to="/settings"
          icon={<IoSettingsOutline />}
          activeIcon={<IoSettingsSharp />}
          label="Settings"
        />
      </div>

      {/* ── Bottom actions ─────────────────────────────────── */}
      <div className="flex flex-col items-center gap-2 mt-auto">
        {/* Dark-mode toggle */}
        <Tooltip content={isDark ? 'Light mode' : 'Dark mode'} position="right">
          <button
            className="btn-icon"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {isDark
              ? <IoSunnyOutline size={20} />
              : <IoMoonOutline  size={20} />
            }
          </button>
        </Tooltip>

        {/* User avatar with dropdown */}
        <Tooltip content="Account" position="right">
          <Dropdown
            trigger={
              <button
                className="relative flex items-center justify-center rounded-full
                  focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2
                  dark:focus:ring-offset-dark-surface"
                aria-label="User menu"
              >
                <Avatar
                  src={user?.profilePic}
                  name={user?.username}
                  userId={user?._id}
                  size="sm"
                  online={isConnected}
                />
              </button>
            }
            items={profileMenuItems}
            align="right"
          />
        </Tooltip>
      </div>
    </nav>
  );
}
