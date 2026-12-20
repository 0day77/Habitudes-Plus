import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { UNCATEGORIZED_LABEL } from '../../data/habitOptions.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';

export function DeleteCategoryDialog({
  category,
  affectedCount,
  alternativeCategories,
  onCancel,
  onConfirm,
}) {
  const [targetCategory, setTargetCategory] = useState(UNCATEGORIZED_LABEL);

  const isOpen = Boolean(category);

  useEffect(() => {
    if (isOpen) {
      setTargetCategory(UNCATEGORIZED_LABEL);
    }
  }, [isOpen, category]);

  useEscapeKey(isOpen, onCancel);

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-category-title"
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
            className="relative z-10 w-full max-w-md rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <Trash2 className="h-5 w-5" strokeWidth={2.2} />
            </div>

            <h2
              id="delete-category-title"
              className="mt-4 font-display text-xl font-bold tracking-tight text-[var(--text-primary)]"
            >
              Delete "{category.name}"?
            </h2>

            {affectedCount > 0 ? (
              <div className="mt-2 space-y-4">
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {affectedCount === 1
                    ? '1 habit is currently assigned to this category. It will not be deleted.'
                    : `${affectedCount} habits are currently assigned to this category. They will not be deleted.`}
                </p>

                <div>
                  <label
                    htmlFor="reassign-category"
                    className="block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Move {affectedCount === 1 ? 'this habit' : 'these habits'} to
                  </label>
                  <select
                    id="reassign-category"
                    value={targetCategory}
                    onChange={(event) => setTargetCategory(event.target.value)}
                    className="mt-2 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  >
                    <option value={UNCATEGORIZED_LABEL}>
                      Leave uncategorized
                    </option>
                    {alternativeCategories.map((item) => (
                      <option key={item.id} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                No habits are assigned to this category. You can safely delete it.
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="h-10 rounded-full bg-[var(--bg-surface-muted)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onConfirm(category.id, targetCategory)}
                className="h-10 rounded-full bg-rose-500 px-5 text-sm font-semibold text-white hover:bg-rose-600 transition-colors whitespace-nowrap shrink-0"
              >
                Delete category
              </button>
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
