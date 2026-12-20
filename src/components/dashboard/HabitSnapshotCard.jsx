import { useMemo } from 'react';
import { Flag, Flame, Trophy, Pencil, Trash2 } from 'lucide-react';
import {
  getHabitCurrentStreak,
  getHabitBestStreak,
  getHabitConsistency,
} from '../../utils/habitMetrics.js';
import {
  getPastDateKeys,
  getEffectiveHabitStartKey,
  formatShortStartDate,
  formatDayNumber,
  isTodayKey,
  isHabitScheduledOnDate,
} from '../../utils/dateUtils.js';
import { formatFrequencyLabel } from '../../data/habitOptions.js';
import { HabitIcon } from '../habits/HabitIcon.jsx';

export function HabitSnapshotCard({ habit, categoryObj, onEdit, onDelete }) {
  const snapshot = useMemo(() => {
    if (!habit) {
      return null;
    }
    return {
      currentStreak: getHabitCurrentStreak(habit.completedDates, habit),
      bestStreak: getHabitBestStreak(habit.completedDates, habit),
      consistency: getHabitConsistency(habit, 28),
      last28Keys: getPastDateKeys(28),
      startKey: getEffectiveHabitStartKey(habit),
      completedSet: new Set(habit.completedDates),
      frequencyText: formatFrequencyLabel(habit.frequency, habit.selectedDays),
    };
  }, [habit]);

  if (!habit || !snapshot) {
    return null;
  }

  const {
    currentStreak,
    bestStreak,
    consistency,
    last28Keys,
    startKey,
    completedSet,
    frequencyText,
  } = snapshot;
  const effectiveColor = habit.color || categoryObj?.color || '';
  const effectiveIcon =
    habit.icon && habit.icon !== 'none' ? habit.icon : categoryObj?.icon || 'none';

  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
            <span>Selected habit</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{frequencyText}</span>
          </div>
          <div className="mt-1 flex items-center gap-2 min-w-0">
            {effectiveIcon && effectiveIcon !== 'none' ? (
              <span
                className="shrink-0"
                style={{ color: effectiveColor || 'var(--accent-primary)' }}
              >
                <HabitIcon iconId={effectiveIcon} className="h-5 w-5" strokeWidth={2.2} />
              </span>
            ) : null}
            <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] truncate">
              {habit.title}
            </h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            {habit.description || `${habit.goal} · ${habit.category}`}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(habit)}
            aria-label={`Edit ${habit.title}`}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Pencil className="h-4 w-4" strokeWidth={2.1} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(habit)}
            aria-label={`Delete ${habit.title}`}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
          >
            <Trash2 className="h-4 w-4" strokeWidth={2.1} />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2 rounded-2xl bg-[var(--bg-surface-muted)] px-4 py-3">
        <div>
          <div className="text-xs font-medium text-[var(--text-secondary)]">
            Goal
          </div>
          <div className="mt-0.5 text-sm font-semibold text-[var(--text-primary)] tabular-nums">
            {habit.goal} · {habit.category}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div
            className="font-display text-2xl font-bold tabular-nums"
            style={{ color: effectiveColor || 'var(--accent-primary)' }}
          >
            {consistency}%
          </div>
          <div className="text-[11px] font-medium text-[var(--text-muted)]">
            28 days
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-[var(--bg-surface-muted)] px-3 py-2.5 min-w-0">
          <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
            <Flame className="h-3.5 w-3.5 text-[var(--accent-streak)] shrink-0" />
            <span className="truncate">Current</span>
          </div>
          <div className="mt-1 font-display text-base font-bold tabular-nums text-[var(--text-primary)]">
            {currentStreak}d
          </div>
        </div>

        <div className="rounded-xl bg-[var(--bg-surface-muted)] px-3 py-2.5 min-w-0">
          <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
            <Trophy className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" />
            <span className="truncate">Best</span>
          </div>
          <div className="mt-1 font-display text-base font-bold tabular-nums text-[var(--text-primary)]">
            {bestStreak}d
          </div>
        </div>

        <div className="rounded-xl bg-[var(--bg-surface-muted)] px-3 py-2.5 min-w-0">
          <div className="flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
            <Flag className="h-3.5 w-3.5 text-[var(--text-secondary)] shrink-0" />
            <span className="truncate">Started</span>
          </div>
          <div className="mt-1 font-display text-xs font-bold tabular-nums text-[var(--text-primary)] truncate">
            {formatShortStartDate(habit.createdAt)}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-[var(--border-subtle)]">
        <div className="flex items-center justify-between text-xs text-[var(--text-secondary)] mb-2.5">
          <span>Recent activity</span>
          <span className="tabular-nums text-[var(--text-muted)]">
            Last 28 days
          </span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {last28Keys.map((dateKey) => {
            const done = completedSet.has(dateKey);
            const active = dateKey >= startKey;
            const scheduled = isHabitScheduledOnDate(habit, dateKey);
            const today = isTodayKey(dateKey);
            const label = done
              ? 'Completed'
              : !active
              ? 'Before start'
              : scheduled
              ? 'Missed'
              : 'Rest day';
            return (
              <div
                key={dateKey}
                title={`${formatShortStartDate(dateKey)} · ${label}`}
                style={
                  done && effectiveColor
                    ? { backgroundColor: effectiveColor, color: '#101812' }
                    : undefined
                }
                className={`flex h-7 items-center justify-center rounded-lg text-[11px] font-semibold tabular-nums transition-colors ${
                  done
                    ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                    : active && scheduled
                    ? 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
                    : 'bg-transparent text-[var(--text-muted)]/45 border border-[var(--border-subtle)]'
                } ${today ? 'ring-1 ring-[var(--accent-streak)] ring-offset-1 ring-offset-[var(--bg-surface)]' : ''}`}
              >
                {formatDayNumber(dateKey)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
