import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback((message, type = 'info', duration = 3500) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => removeToast(id), duration);
    }, [removeToast]);

    const toast = {
        success: (msg) => showToast(msg, 'success'),
        error: (msg) => showToast(msg, 'error', 4500),
        info: (msg) => showToast(msg, 'info')
    };

    const colors = {
        success: 'bg-green-900/95 border-green-500 text-green-100',
        error: 'bg-red-900/95 border-red-500 text-red-100',
        info: 'bg-blue-900/95 border-blue-500 text-blue-100'
    };

    return (
        <ToastContext.Provider value={{ toast }}>
            {children}
            <div className="fixed top-4 right-4 z-[200] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)]" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.id} className={`border rounded-xl px-4 py-3 shadow-2xl text-sm flex justify-between items-start gap-3 ${colors[t.type] || colors.info}`}>
                        <span>{t.message}</span>
                        <button type="button" onClick={() => removeToast(t.id)} aria-label="Dismiss notification" className="opacity-70 hover:opacity-100 font-bold">
                            &times;
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => useContext(ToastContext);
