import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, Flame, BarChart2, Pencil, Trash2 } from 'lucide-react';
import { getHabitCurrentStreak } from '../../utils/habitMetrics.js';
import { calculateHabitXp } from '../../utils/gamificationUtils.js';
import { formatFrequencyLabel } from '../../data/habitOptions.js';
import { HabitIcon } from '../habits/HabitIcon.jsx';

export const HabitCard = memo(function HabitCard({
  habit,
  categoryObj,
  isCompleted,
  isSelected,
  onToggle,
  onInspect,
  onEdit,
  onDelete,
}) {
  const streak = useMemo(
    () => getHabitCurrentStreak(habit.completedDates, habit),
    [habit]
  );
  const frequencyText = formatFrequencyLabel(habit.frequency, habit.selectedDays);
  const habitXp = habit.xp || calculateHabitXp(habit.goalValue, habit.goalUnit);
  const effectiveColor = habit.color || categoryObj?.color || '';
  const effectiveIcon =
    habit.icon && habit.icon !== 'none' ? habit.icon : categoryObj?.icon || 'none';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={`group flex items-center gap-3.5 rounded-[22px] border px-4 py-3.5 sm:px-5 sm:py-4 transition-colors ${
        isCompleted
          ? 'bg-[var(--bg-card-done)] border-[var(--border-done)]'
          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:bg-[var(--bg-card-hover)]'
      } ${isSelected ? 'ring-1 ring-[var(--accent-primary)]/45' : ''}`}
    >
      <button
        type="button"
        onClick={() => onToggle(habit.id)}
        aria-label={
          isCompleted
            ? `Mark ${habit.title} as incomplete`
            : `Mark ${habit.title} as completed`
        }
        aria-pressed={isCompleted}
        style={
          isCompleted && effectiveColor
            ? { backgroundColor: effectiveColor, color: '#101812' }
            : !isCompleted && effectiveColor
            ? { borderColor: effectiveColor }
            : undefined
        }
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${
          isCompleted
            ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
            : 'border-2 border-[var(--text-muted)]/60 text-transparent hover:border-[var(--accent-primary)]'
        }`}
      >
        <motion.span
          initial={false}
          animate={{ scale: isCompleted ? 1 : 0.65, opacity: isCompleted ? 1 : 0 }}
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center justify-center"
        >
          <Check className="h-5 w-5" strokeWidth={3} />
        </motion.span>
      </button>

      <button
        type="button"
        onClick={() => onInspect(habit.id)}
        className="flex flex-1 flex-col items-start text-left min-w-0 py-0.5"
      >
        <span className="flex items-center gap-2 w-full min-w-0">
          {effectiveIcon && effectiveIcon !== 'none' ? (
            <span
              className="shrink-0"
              style={{ color: effectiveColor || 'var(--accent-primary)' }}
            >
              <HabitIcon iconId={effectiveIcon} className="h-4 w-4" strokeWidth={2.2} />
            </span>
          ) : null}
          <span
            className={`font-display text-[17px] font-semibold leading-snug tracking-tight truncate transition-colors ${
              isCompleted
                ? 'text-[var(--text-primary)] line-through decoration-[var(--accent-primary)]/55 decoration-2'
                : 'text-[var(--text-primary)]'
            }`}
          >
            {habit.title}
          </span>
        </span>
        <span className="mt-1 flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] truncate max-w-full">
          <span className="tabular-nums">{habit.goal}</span>
          <span aria-hidden="true">·</span>
          <span>{habit.category}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{frequencyText}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums text-[var(--accent-primary)]">
            +{habitXp} XP
          </span>
        </span>
      </button>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <div
          className="flex items-center gap-1 min-w-[38px] justify-end mr-0.5"
          title={`${streak}-day current streak`}
        >
          <Flame
            className={`h-4 w-4 shrink-0 ${
              streak > 0 ? 'text-[var(--accent-streak)]' : 'text-[var(--text-muted)]'
            }`}
            strokeWidth={2.2}
          />
          <span
            className={`text-sm font-semibold tabular-nums ${
              streak > 0 ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'
            }`}
          >
            {streak}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onEdit(habit)}
          aria-label={`Edit ${habit.title}`}
          className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0"
        >
          <Pencil className="h-4 w-4" strokeWidth={2.1} />
        </button>

        <button
          type="button"
          onClick={() => onDelete(habit)}
          aria-label={`Delete ${habit.title}`}
          className="hidden sm:flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 transition-colors shrink-0"
        >
          <Trash2 className="h-4 w-4" strokeWidth={2.1} />
        </button>

        <button
          type="button"
          onClick={() => onInspect(habit.id)}
          aria-label={`View snapshot for ${habit.title}`}
          className={`flex h-10 w-10 items-center justify-center rounded-2xl transition-colors shrink-0 ${
            isSelected
              ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
              : isCompleted
              ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-[var(--accent-primary-ink)]'
              : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <BarChart2 className="h-[18px] w-[18px]" strokeWidth={2.3} />
        </button>
      </div>
    </motion.div>
  );
});
