import React from 'react';

const EmptyState = ({ title = 'No data found', description = '' }) => (
  <div className="text-center py-12 px-4">
    <p className="text-base font-semibold text-[var(--color-text)]">{title}</p>
    {description && <p className="text-sm text-[var(--color-muted)] mt-1">{description}</p>}
  </div>
);

export default EmptyState;
