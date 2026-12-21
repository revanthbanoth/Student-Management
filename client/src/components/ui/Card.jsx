import React from 'react';

const Card = ({ className = '', children }) => (
    <div className={`bg-gray-800 border border-gray-700 rounded-2xl shadow-xl p-6 ${className}`}>
        {children}
    </div>
);

export default Card;
