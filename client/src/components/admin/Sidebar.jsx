import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  BsGrid, BsPeople, BsPerson, BsCollection, BsCalendarEvent,
  BsCalendarRange, BsBook, BsPersonCheck, BsArrowUpRightCircle,
  BsCashStack, BsGear, BsBoxArrowRight, BsBuilding, BsX,
  BsSun, BsMoon
} from 'react-icons/bs';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { schoolContent } from '../../content/schoolContent';

const NAV_GROUPS = [
  {
    title: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: BsGrid, exact: true }
    ]
  },
  {
    title: 'People',
    items: [
      { to: '/dashboard/students', label: 'Students', icon: BsPeople },
      { to: '/dashboard/teachers', label: 'Teachers', icon: BsPerson }
    ]
  },
  {
    title: 'Academics',
    items: [
      { to: '/dashboard/classes', label: 'Classes', icon: BsCollection },
      { to: '/dashboard/academic-years', label: 'Academic Years', icon: BsCalendarRange },
      { to: '/dashboard/subjects', label: 'Subjects', icon: BsBook },
      { to: '/dashboard/assignments', label: 'Assignments', icon: BsPersonCheck },
      { to: '/dashboard/promote', label: 'Promote Students', icon: BsArrowUpRightCircle }
    ]
  },
  {
    title: 'Examinations',
    items: [
      { to: '/dashboard/examination', label: 'Examination Cell', icon: BsCalendarEvent }
    ]
  },
  {
    title: 'Fees',
    items: [
      { to: '/dashboard/fees', label: 'Fees & Receipts', icon: BsCashStack }
    ]
  },
  {
    title: 'Settings',
    items: [
      { to: '/dashboard/settings', label: 'School Settings', icon: BsGear }
    ]
  }
];

const Sidebar = ({ isOpen = false, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const isRouteActive = (to, exact) => {
    if (exact) return location.pathname === to;
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const content = (
    <div className="w-64 bg-[var(--color-surface)] text-[var(--color-text)] h-full flex flex-col border-r border-[var(--color-border)] overflow-hidden">
      {/* Brand header */}
      <div className="px-4 h-16 flex items-center justify-between border-b border-[var(--color-border)] shrink-0">
        <Link
          to="/dashboard"
          onClick={() => onClose && onClose()}
          className="flex items-center gap-2.5 min-w-0"
        >
          <div className="w-8 h-8 rounded-[6px] bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
            <BsBuilding size={16} aria-hidden="true" />
          </div>
          <div className="truncate">
            <span className="block font-bold text-sm leading-tight truncate">
              {schoolContent.shortName}
            </span>
            <span className="block text-[11px] text-[var(--color-muted)]">
              Admin Office
            </span>
          </div>
        </Link>
        {onClose && (
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
            className="lg:hidden w-10 h-10 rounded-[6px] flex items-center justify-center text-[var(--color-muted)] hover:bg-[var(--color-paper)] hover:text-[var(--color-text)]"
          >
            <BsX size={24} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Grouped navigation (only this area scrolls) */}
      <nav className="flex-1 min-h-0 py-4 px-3 overflow-y-auto space-y-5" aria-label="Admin Navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-muted)]">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon, exact }) => {
                const active = isRouteActive(to, exact);
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      onClick={() => onClose && onClose()}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-3 min-h-[40px] px-3 py-2 rounded-[6px] text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[#1E3A5F] text-white'
                          : 'text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-paper)]'
                      }`}
                    >
                      <Icon className="shrink-0 text-base" aria-hidden="true" />
                      <span className="truncate">{label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer actions */}
      <div className="p-3 border-t border-[var(--color-border)] space-y-1 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center gap-3 w-full min-h-[44px] px-3 py-2 rounded-[6px] text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-paper)] transition-colors"
        >
          {theme === 'dark'
            ? <BsSun className="shrink-0 text-base" aria-hidden="true" />
            : <BsMoon className="shrink-0 text-base" aria-hidden="true" />}
          <span>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</span>
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 w-full min-h-[44px] px-3 py-2 rounded-[6px] text-sm font-medium text-[#A4432F] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#3A1E1E] transition-colors"
        >
          <BsBoxArrowRight className="shrink-0 text-base" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-30 w-64 h-screen">{content}</aside>

      {/* Mobile / tablet slide-in drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex" role="dialog" aria-modal="true" aria-label="Admin menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/45"
              onClick={onClose}
              aria-hidden="true"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="relative z-10 h-full"
            >
              {content}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
