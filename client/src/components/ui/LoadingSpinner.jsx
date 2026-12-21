import React from 'react';

const LoadingSpinner = ({ label = 'Loading...' }) => (
  <div
    className="flex flex-col items-center justify-center py-16 gap-3 text-[var(--color-muted)]"
    role="status"
    aria-live="polite"
  >
    <div className="w-8 h-8 rounded-full border-4 border-[var(--color-border)] border-t-[#1E3A5F] animate-spin" />
    <span className="text-sm font-medium">{label}</span>
  </div>
);

export default LoadingSpinner;
