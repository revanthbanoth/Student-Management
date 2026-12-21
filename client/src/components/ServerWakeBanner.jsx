import React, { useEffect, useState } from 'react';
import { onServerWakeChange } from '../api';

const ServerWakeBanner = () => {
    const [waking, setWaking] = useState(false);

    useEffect(() => onServerWakeChange(setWaking), []);

    if (!waking) return null;
    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed bottom-4 left-4 right-4 md:left-auto md:right-20 md:max-w-md z-[150] bg-amber-900/95 border border-amber-500 text-amber-100 rounded-xl px-4 py-3 shadow-2xl flex items-center gap-3 text-sm"
        >
            <div className="w-4 h-4 rounded-full border-2 border-amber-300 border-t-transparent animate-spin shrink-0" />
            <span>Waking up the server (free tier can take up to 50 seconds)...</span>
        </div>
    );
};

export default ServerWakeBanner;
