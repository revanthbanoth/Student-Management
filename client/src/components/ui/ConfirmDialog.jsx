import React from 'react';
import Button from './Button';

const ConfirmDialog = ({
  open,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  onConfirm,
  onCancel
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[120] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-t-[10px] sm:rounded-[8px] p-6 max-w-sm w-full space-y-4 shadow-lg">
        <h3 id="confirm-dialog-title" className="text-lg font-bold text-[var(--color-text)]">
          {title}
        </h3>
        <p className="text-sm text-[var(--color-muted)] leading-relaxed">{message}</p>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onCancel} className="min-h-[44px]">
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} className="min-h-[44px]">
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
