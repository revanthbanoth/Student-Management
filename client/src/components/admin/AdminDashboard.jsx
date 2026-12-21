import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { BsList, BsSun, BsMoon } from 'react-icons/bs';
import Sidebar from './Sidebar';
import { useTheme } from '../../context/ThemeContext';
import { schoolContent } from '../../content/schoolContent';

const AdminDashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-screen bg-[var(--color-bg)] text-[var(--color-text)] overflow-x-hidden">
      {/* Desktop fixed sidebar & mobile/tablet drawer */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile & tablet top bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 flex items-center justify-between px-3 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setSidebarOpen(true)}
            className="w-11 h-11 rounded-[6px] flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-paper)]"
          >
            <BsList size={24} aria-hidden="true" />
          </button>
          <span className="font-bold text-sm truncate px-2">
            {schoolContent.shortName} · Admin
          </span>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            className="w-11 h-11 rounded-[6px] flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-paper)]"
          >
            {theme === 'dark' ? <BsSun size={18} aria-hidden="true" /> : <BsMoon size={18} aria-hidden="true" />}
          </button>
        </header>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
