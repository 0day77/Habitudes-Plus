import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus } from 'lucide-react';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import { CategoryListPanel } from './CategoryListPanel.jsx';

export function CategoriesManagerModal({
  isOpen,
  suspendEscape = false,
  categories,
  habits,
  onClose,
  onAdd,
  onEdit,
  onDelete,
}) {
  useEscapeKey(isOpen && !suspendEscape, onClose);

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="manage-categories-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
              <h2
                id="manage-categories-title"
                className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]"
              >
                Manage categories
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              <CategoryListPanel
                categories={categories}
                habits={habits}
                onAdd={onAdd}
                onEdit={onEdit}
                onDelete={onDelete}
                showHeader={false}
              />
            </div>

            <div className="flex items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] px-6 py-4">
              <button
                type="button"
                onClick={onAdd}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--accent-primary-ink)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" strokeWidth={2.5} />
                <span>Add Category</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="h-10 rounded-full bg-[var(--bg-surface-muted)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                Done
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
