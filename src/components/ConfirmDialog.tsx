import React, {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {SCHEMA_LIMITS, type ConfirmDialogRequest} from '../types';

interface ConfirmDialogProps {
  dialog: ConfirmDialogRequest | null;
  onClose: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  dialog,
  onClose,
}) => {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (dialog) {
      setReason('');
      setBusy(false);
    }
  }, [dialog]);

  const handleConfirm = async () => {
    if (!dialog || busy) return;
    setBusy(true);
    try {
      await dialog.onConfirm(reason.trim());
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {dialog && (
        <motion.div
          key="confirm-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
          initial={{opacity: 0}}
          animate={{opacity: 1}}
          exit={{opacity: 0}}
          transition={{duration: 0.2}}
          className="absolute inset-0 z-[70] flex items-center justify-center p-6"
        >
          <div
            onClick={busy ? undefined : onClose}
            className="absolute inset-0 bg-[#422812]/44 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{opacity: 0, y: 12, scale: 0.96}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 8, scale: 0.96}}
            transition={{duration: 0.24, ease: [0.22, 1, 0.36, 1]}}
            className="paper-card relative z-10 w-full max-w-[336px] rounded-[20px] px-5 pt-5 pb-4"
          >
            <h3
              id="confirm-dialog-title"
              className="font-display text-[24px] font-bold text-[#5A3A1E]"
            >
              {dialog.title}
            </h3>
            <p className="mt-1.5 text-[14px] leading-relaxed font-light text-[#695C52]">
              {dialog.message}
            </p>

            {dialog.showReasonInput && (
              <div className="mt-3.5 flex flex-col gap-1.5">
                <label
                  htmlFor="dialog-reason-input"
                  className="text-[12px] font-medium text-[#5A3A1E]"
                >
                  Reason <span className="font-light text-[#695C52]">(optional)</span>
                </label>
                <input
                  id="dialog-reason-input"
                  type="text"
                  maxLength={SCHEMA_LIMITS.REPORT_REASON_MAX}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Inappropriate or unkind content"
                  className="min-h-[48px] w-full rounded-xl border border-[#DFC1A9] bg-[#FFFBF2] px-3.5 text-[16px] text-[#5A3A1E] placeholder:text-[#A4917F] focus:border-[#8B5E34] focus:outline-none"
                />
              </div>
            )}

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={onClose}
                className="min-h-[48px] rounded-full px-4 text-[14px] font-medium text-[#8B5E34] active:opacity-70"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirm}
                className={`inline-flex min-h-[48px] items-center justify-center rounded-full px-5 text-[14px] font-medium text-white active:scale-[0.97] disabled:opacity-60 ${
                  dialog.destructive ? 'bg-[#BA1A1A]' : 'btn-gold-grad'
                }`}
              >
                {busy ? 'Please wait…' : dialog.confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
