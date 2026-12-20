import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';

export function DeleteHabitDialog({
  isOpen,
  title,
  description,
  confirmLabel = 'Delete habit',
  cancelLabel = 'Cancel',
  onCancel,
  onConfirm,
}) {
  useEscapeKey(isOpen, onCancel);

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onCancel}
            className="absolute inset-0 bg-black/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-sm rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <Trash2 className="h-5 w-5" strokeWidth={2.2} />
            </div>

            <h2
              id="delete-dialog-title"
              className="mt-4 font-display text-xl font-bold tracking-tight text-[var(--text-primary)]"
            >
              {title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {description}
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="h-10 rounded-full bg-[var(--bg-surface-muted)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="h-10 rounded-full bg-rose-500 px-5 text-sm font-semibold text-white hover:bg-rose-600 transition-colors whitespace-nowrap shrink-0"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
