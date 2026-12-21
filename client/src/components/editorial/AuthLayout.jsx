import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { BsBuilding, BsSun, BsMoon, BsArrowLeft } from 'react-icons/bs';
import { useTheme } from '../../context/ThemeContext';
import { schoolContent } from '../../content/schoolContent';

const AuthLayout = ({
  photo,
  photoAlt,
  photoCaption,
  backTo = '/',
  backLabel = 'Back to school home',
  children
}) => {
  const { theme, toggleTheme } = useTheme();
  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text)] overflow-x-hidden">
      {/* Minimal top header */}
      <header className="w-full bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-[6px] bg-[#1E3A5F] text-white flex items-center justify-center shrink-0">
              <BsBuilding aria-hidden="true" className="text-lg" />
            </div>
            <div className="truncate">
              <span className="block font-bold text-sm md:text-base leading-tight truncate">
                {schoolContent.name}
              </span>
              <span className="block text-xs text-[var(--color-muted)]">
                School Portal · {schoolContent.academicYear}
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={backTo}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-[6px] text-sm font-medium text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-paper)] transition-colors"
            >
              <BsArrowLeft aria-hidden="true" /> {backLabel}
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="w-11 h-11 rounded-[6px] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text)] hover:bg-[var(--color-paper)] transition-colors"
            >
              {theme === 'dark' ? <BsSun aria-hidden="true" /> : <BsMoon aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main split content: mobile shows form first, desktop shows photo beside form */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="w-full max-w-5xl bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          {/* Campus photo panel (desktop left; subtle banner below form on mobile) */}
          <div className="order-2 lg:order-1 lg:col-span-6 relative bg-[#ECE7DD] dark:bg-[#232F40] min-h-[200px] lg:min-h-[540px] flex flex-col justify-end">
            <img
              src={photo}
              alt={photoAlt}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
            {photoCaption && (
              <div className="hidden lg:block relative z-10 p-6 bg-[#1E3A5F]/88 text-white">
                <p className="text-xs uppercase tracking-widest text-[#F6D58E] font-semibold mb-1">
                  {schoolContent.shortName}
                </p>
                <p className="text-sm leading-relaxed text-white/95">{photoCaption}</p>
              </div>
            )}
          </div>

          {/* Form panel (always first on mobile) */}
          <div className="order-1 lg:order-2 lg:col-span-6 p-6 sm:p-8 md:p-10 flex flex-col justify-center">
            {children}
          </div>
        </motion.div>
      </main>

      {/* Simple footer */}
      <footer className="py-5 px-4 text-center text-xs text-[var(--color-muted)] border-t border-[var(--color-border)] bg-[var(--color-surface)]">
        © {year} {schoolContent.name}. Need help signing in? Contact the school office
        {schoolContent.phone ? ` at ${schoolContent.phone}` : ''}.
      </footer>
    </div>
  );
};

export default AuthLayout;
