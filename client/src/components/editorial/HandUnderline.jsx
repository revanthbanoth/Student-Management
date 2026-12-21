import React from 'react';
import { motion } from 'motion/react';

const HandUnderline = ({ color = '#C98A1B', className = '' }) => (
    <svg
        viewBox="0 0 220 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`w-full h-3 overflow-visible ${className}`}
        preserveAspectRatio="none"
    >
        <motion.path
            d="M3 12C54 4 132 3 217 10"
            stroke={color}
            strokeWidth="4"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.4 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.55, delay: 0.2, ease: 'easeOut' }}
        />
    </svg>
);

export default HandUnderline;
