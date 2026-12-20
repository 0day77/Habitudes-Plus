import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { HABIT_COLORS, CATEGORY_ICONS } from '../../data/habitOptions.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import { HabitIcon } from '../habits/HabitIcon.jsx';

function buildInitialCategoryForm(category) {
  if (!category) {
    return {
      name: '',
      color: HABIT_COLORS[0].value,
      icon: 'folder',
    };
  }
  return {
    name: category.name || '',
    color: category.color || HABIT_COLORS[0].value,
    icon: category.icon || 'folder',
  };
}

export function CategoryFormModal({
  isOpen,
  initialCategory,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(() => buildInitialCategoryForm(initialCategory));
  const [error, setError] = useState('');

  const isEditing = Boolean(initialCategory);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialCategoryForm(initialCategory));
      setError('');
    }
  }, [isOpen, initialCategory]);

  useEscapeKey(isOpen, onClose);

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = onSubmit({
      name: form.name,
      color: form.color,
      icon: form.icon,
    });
    if (result && result.ok === false) {
      setError(result.error || 'Could not save category.');
      return;
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="category-modal-title"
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
            className="relative z-10 flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
              <h2
                id="category-modal-title"
                className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]"
              >
                {isEditing ? 'Edit category' : 'Add category'}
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

            <form
              onSubmit={handleSubmit}
              className="flex flex-1 flex-col overflow-y-auto"
              noValidate
            >
              <div className="space-y-5 px-6 py-5">
                <div>
                  <label
                    htmlFor="category-name"
                    className="block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Category name
                  </label>
                  <input
                    id="category-name"
                    type="text"
                    autoFocus
                    maxLength={40}
                    value={form.name}
                    onChange={(event) => {
                      setForm((prev) => ({ ...prev, name: event.target.value }));
                      if (error) {
                        setError('');
                      }
                    }}
                    placeholder="Health, Reading, Creativity..."
                    className="mt-2 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                  {error ? (
                    <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {error}
                    </p>
                  ) : null}
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">
                    Color
                  </span>
                  <div className="mt-2 flex flex-wrap items-center gap-2.5">
                    {HABIT_COLORS.map((swatch) => {
                      const active = form.color === swatch.value;
                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          aria-label={`Color ${swatch.label}`}
                          aria-pressed={active}
                          onClick={() =>
                            setForm((prev) => ({ ...prev, color: swatch.value }))
                          }
                          style={{ backgroundColor: swatch.value }}
                          className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform ${
                            active
                              ? 'scale-105 ring-2 ring-[var(--text-primary)] ring-offset-2 ring-offset-[var(--bg-surface)]'
                              : 'hover:scale-105'
                          }`}
                        >
                          {active ? (
                            <Check className="h-4 w-4 text-[#101812]" strokeWidth={3} />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">
                    Icon
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {CATEGORY_ICONS.map((item) => {
                      const active = form.icon === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-label={`Icon ${item.label}`}
                          aria-pressed={active}
                          onClick={() =>
                            setForm((prev) => ({ ...prev, icon: item.id }))
                          }
                          style={
                            active && form.color
                              ? { backgroundColor: form.color, color: '#101812' }
                              : undefined
                          }
                          className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                            active
                              ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                              : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <HabitIcon iconId={item.id} className="h-[18px] w-[18px]" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] px-6 py-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-11 rounded-full bg-[var(--bg-surface-muted)] px-5 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-11 rounded-full bg-[var(--accent-primary)] px-6 text-sm font-semibold text-[var(--accent-primary-ink)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  {isEditing ? 'Save changes' : 'Add category'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
