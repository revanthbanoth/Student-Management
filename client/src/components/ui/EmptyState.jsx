import React from 'react';

const EmptyState = ({ title = 'No data found', description = '' }) => (
    <div className="text-center py-12 px-4 text-gray-400">
        <p className="text-lg font-semibold">{title}</p>
        {description && <p className="text-sm text-gray-500 mt-1">{description}</p>}
    </div>
);

export default EmptyState;
