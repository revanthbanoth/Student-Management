import React from 'react';

const VARIANTS = {
    primary: 'bg-blue-600 hover:bg-blue-500 text-white',
    success: 'bg-green-600 hover:bg-green-500 text-white',
    danger: 'bg-red-600 hover:bg-red-500 text-white',
    secondary: 'bg-gray-700 hover:bg-gray-600 text-gray-100'
};

const Button = ({ variant = 'primary', className = '', type = 'button', ...props }) => (
    <button
        type={type}
        className={`px-4 py-2 rounded-lg font-bold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-400 ${VARIANTS[variant] || VARIANTS.primary} ${className}`}
        {...props}
    />
);

export default Button;
