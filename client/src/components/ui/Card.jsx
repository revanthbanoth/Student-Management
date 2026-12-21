import React from 'react';

const Card = ({ className = '', children }) => (
  <div
    className={`bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[8px] shadow-sm p-5 md:p-6 ${className}`}
  >
    {children}
  </div>
);

export default Card;
