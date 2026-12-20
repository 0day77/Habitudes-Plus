import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import {
  GOAL_UNITS,
  WEEKDAY_OPTIONS,
  HABIT_COLORS,
  HABIT_ICONS,
  UNCATEGORIZED_LABEL,
} from '../../data/habitOptions.js';
import { useHabitStore } from '../../store/useHabitStore.js';
import { calculateHabitXp } from '../../utils/gamificationUtils.js';
import { useEscapeKey } from '../../hooks/useEscapeKey.js';
import { HabitIcon } from './HabitIcon.jsx';

function buildInitialForm(habit, categories) {
  const defaultCategory = categories[0]?.name || UNCATEGORIZED_LABEL;
  if (!habit) {
    return {
      title: '',
      description: '',
      category: defaultCategory,
      goalValue: '30',
      goalUnit: GOAL_UNITS[0].value,
      frequency: 'daily',
      selectedDays: [1, 2, 3, 4, 5],
      color: '',
      icon: 'none',
    };
  }

  return {
    title: habit.title || '',
    description: habit.description || '',
    category: habit.category || UNCATEGORIZED_LABEL,
    goalValue: String(habit.goalValue || 1),
    goalUnit: habit.goalUnit || GOAL_UNITS[0].value,
    frequency: habit.frequency === 'weekdays' ? 'weekdays' : 'daily',
    selectedDays:
      Array.isArray(habit.selectedDays) && habit.selectedDays.length > 0
        ? habit.selectedDays
        : [1, 2, 3, 4, 5],
    color: habit.color || '',
    icon: habit.icon || 'none',
  };
}

export function HabitFormModal({ isOpen, initialHabit, onClose, onSubmit }) {
  const categories = useHabitStore((state) => state.categories);
  const [form, setForm] = useState(() => buildInitialForm(initialHabit, categories));
  const [errors, setErrors] = useState({});

  const isEditing = Boolean(initialHabit);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialForm(initialHabit, useHabitStore.getState().categories));
      setErrors({});
    }
  }, [isOpen, initialHabit]);

  useEscapeKey(isOpen, onClose);

  const toggleDay = (dayValue) => {
    setForm((prev) => {
      const exists = prev.selectedDays.includes(dayValue);
      const selectedDays = exists
        ? prev.selectedDays.filter((value) => value !== dayValue)
        : [...prev.selectedDays, dayValue];
      return { ...prev, selectedDays };
    });
    if (errors.selectedDays) {
      setErrors((prev) => ({ ...prev, selectedDays: '' }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!form.title.trim()) {
      nextErrors.title = 'Enter a habit name.';
    }

    const numericGoal = Number(form.goalValue);
    if (!Number.isFinite(numericGoal) || numericGoal <= 0) {
      nextErrors.goalValue = 'Enter a goal greater than 0.';
    }

    if (form.frequency === 'weekdays' && form.selectedDays.length === 0) {
      nextErrors.selectedDays = 'Select at least one day.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      goalValue: numericGoal,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="habit-modal-title"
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
            className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
              <h2
                id="habit-modal-title"
                className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]"
              >
                {isEditing ? 'Edit habit' : 'New habit'}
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
                    htmlFor="habit-title"
                    className="block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Habit name
                  </label>
                  <input
                    id="habit-title"
                    type="text"
                    autoFocus
                    maxLength={80}
                    value={form.title}
                    onChange={(event) => {
                      setForm((prev) => ({ ...prev, title: event.target.value }));
                      if (errors.title) {
                        setErrors((prev) => ({ ...prev, title: '' }));
                      }
                    }}
                    placeholder="Morning run, Read a chapter..."
                    className="mt-2 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                  {errors.title ? (
                    <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {errors.title}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="habit-description"
                    className="block text-sm font-semibold text-[var(--text-primary)]"
                  >
                    Description
                    <span className="ml-1.5 text-xs font-normal text-[var(--text-muted)]">
                      Optional
                    </span>
                  </label>
                  <textarea
                    id="habit-description"
                    rows={2}
                    maxLength={200}
                    value={form.description}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        description: event.target.value,
                      }))
                    }
                    placeholder="Short note about why or when you do this habit"
                    className="mt-2 w-full resize-none rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                  />
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">
                    Category
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {categories.map((category) => {
                      const active = form.category === category.name;
                      return (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              category: category.name,
                            }))
                          }
                          style={
                            active && category.color
                              ? { backgroundColor: category.color, color: '#101812' }
                              : undefined
                          }
                          className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                              : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {category.icon ? (
                            <HabitIcon
                              iconId={category.icon}
                              className="h-3.5 w-3.5 shrink-0"
                              strokeWidth={2.3}
                            />
                          ) : null}
                          <span>{category.name}</span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          category: UNCATEGORIZED_LABEL,
                        }))
                      }
                      className={`inline-flex h-9 items-center rounded-full px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        form.category === UNCATEGORIZED_LABEL
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                          : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {UNCATEGORIZED_LABEL}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="habit-goal"
                      className="block text-sm font-semibold text-[var(--text-primary)]"
                    >
                      Daily goal
                    </label>
                    <input
                      id="habit-goal"
                      type="number"
                      min="0.5"
                      step="any"
                      value={form.goalValue}
                      onChange={(event) => {
                        setForm((prev) => ({
                          ...prev,
                          goalValue: event.target.value,
                        }));
                        if (errors.goalValue) {
                          setErrors((prev) => ({ ...prev, goalValue: '' }));
                        }
                      }}
                      className="mt-2 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3.5 text-sm tabular-nums text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                    />
                    {errors.goalValue ? (
                      <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {errors.goalValue}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label
                      htmlFor="habit-unit"
                      className="block text-sm font-semibold text-[var(--text-primary)]"
                    >
                      Goal unit
                    </label>
                    <select
                      id="habit-unit"
                      value={form.goalUnit}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          goalUnit: event.target.value,
                        }))
                      }
                      className="mt-2 h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                    >
                      {GOAL_UNITS.map((unit) => (
                        <option key={unit.value} value={unit.value}>
                          {unit.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
                    Reward: <span className="font-semibold text-[var(--accent-primary)]">+{calculateHabitXp(form.goalValue, form.goalUnit)} XP</span> per completion
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">
                    Frequency
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-2 rounded-2xl bg-[var(--bg-surface-muted)] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, frequency: 'daily' }));
                        setErrors((prev) => ({ ...prev, selectedDays: '' }));
                      }}
                      className={`h-9 rounded-xl text-sm font-semibold transition-colors ${
                        form.frequency === 'daily'
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Daily
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, frequency: 'weekdays' }))
                      }
                      className={`h-9 rounded-xl text-sm font-semibold transition-colors ${
                        form.frequency === 'weekdays'
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Selected days
                    </button>
                  </div>

                  {form.frequency === 'weekdays' ? (
                    <div className="mt-3">
                      <div className="grid grid-cols-7 gap-1.5">
                        {WEEKDAY_OPTIONS.map((day) => {
                          const active = form.selectedDays.includes(day.value);
                          return (
                            <button
                              key={day.value}
                              type="button"
                              aria-label={day.label}
                              aria-pressed={active}
                              onClick={() => toggleDay(day.value)}
                              className={`flex h-10 items-center justify-center rounded-xl text-xs font-semibold transition-colors ${
                                active
                                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                              }`}
                            >
                              {day.short}
                            </button>
                          );
                        })}
                      </div>
                      {errors.selectedDays ? (
                        <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                          {errors.selectedDays}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[var(--text-primary)]">
                    Color
                    <span className="ml-1.5 text-xs font-normal text-[var(--text-muted)]">
                      Optional
                    </span>
                  </span>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, color: '' }))}
                      className={`h-9 rounded-full px-3 text-xs font-semibold transition-colors ${
                        !form.color
                          ? 'bg-[var(--accent-primary-soft)] text-[var(--text-primary)] ring-1 ring-[var(--accent-primary)]'
                          : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      Default
                    </button>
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
                    <span className="ml-1.5 text-xs font-normal text-[var(--text-muted)]">
                      Optional
                    </span>
                  </span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {HABIT_ICONS.map((item) => {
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
                          className={`flex h-10 items-center justify-center rounded-xl px-3 text-xs font-semibold transition-colors ${
                            item.id === 'none' ? '' : 'w-10 px-0'
                          } ${
                            active
                              ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                              : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {item.id === 'none' ? (
                            'None'
                          ) : (
                            <HabitIcon iconId={item.id} className="h-[18px] w-[18px]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-4">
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
                  {isEditing ? 'Save changes' : 'Create habit'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
