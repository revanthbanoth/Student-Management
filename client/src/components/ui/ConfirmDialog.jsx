import React from 'react';
import Button from './Button';

const ConfirmDialog = ({ open, title = 'Confirm Action', message, confirmLabel = 'Confirm', onConfirm, onCancel }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-[120] bg-black/75 flex items-center justify-center p-4" role="dialog" aria-modal="true">
            <div className="bg-gray-800 border border-gray-600 rounded-2xl p-6 max-w-sm w-full space-y-4">
                <h3 className="text-lg font-bold text-white">{title}</h3>
                <p className="text-sm text-gray-300">{message}</p>
                <div className="flex justify-end gap-2">
                    <Button variant="secondary" onClick={onCancel}>Cancel</Button>
                    <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
