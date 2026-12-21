import React from 'react';

const VARIANTS = {
  primary: 'bg-[#1E3A5F] hover:bg-[#162C49] text-white',
  success: 'bg-[#15803D] hover:bg-[#166534] text-white',
  danger: 'bg-[#A4432F] hover:bg-[#8B3624] text-white',
  secondary:
    'bg-[var(--color-paper)] hover:bg-[#ECE7DD] dark:hover:bg-[#232F40] text-[var(--color-text)] border border-[var(--color-border)]'
};

const Button = ({ variant = 'primary', className = '', type = 'button', ...props }) => (
  <button
    type={type}
    className={`inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 rounded-[6px] font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A5F] ${VARIANTS[variant] || VARIANTS.primary} ${className}`}
    {...props}
  />
);

export default Button;
