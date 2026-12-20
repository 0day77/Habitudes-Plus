import { Check, X, Clock } from 'lucide-react';
import { ProgressRing } from '../common/ProgressRing.jsx';
import { HabitIcon } from '../habits/HabitIcon.jsx';
import {
  formatSelectedDateTitle,
  getDayCompletionSummary,
} from '../../utils/calendarUtils.js';
import { translate } from '../../utils/i18n.js';

export function DayHistoryPanel({
  selectedDateKey,
  habits,
  categoryByName,
  scopedHabitId,
  accentColor,
  language = 'en',
  onToggleDate,
}) {
  const t = (key) => translate(language, key);
  const summary = getDayCompletionSummary(habits, selectedDateKey, scopedHabitId);
  const allEntries = [
    ...summary.scheduledHabits.map((habit) => ({
      habit,
      completed: habit.completedDates.includes(selectedDateKey),
      extra: false,
      preStart: false,
    })),
    ...summary.extraCompleted.map((habit) => ({
      habit,
      completed: true,
      extra: true,
      preStart: false,
    })),
    ...summary.preStartHabits.map((habit) => ({
      habit,
      completed: false,
      extra: false,
      preStart: true,
    })),
  ];

  const subtitle = summary.isFuture
    ? `${summary.scheduledCount} ${summary.scheduledCount === 1 ? 'habit' : 'habits'} scheduled`
    : `${summary.completedCount} of ${summary.scheduledCount} completed`;

  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {t('dailyCompletionRate')}
          </div>
          <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-[var(--text-primary)] leading-snug">
            {formatSelectedDateTitle(selectedDateKey)}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)] tabular-nums">
            {subtitle}
          </p>
          {!summary.isFuture && summary.missedCount > 0 ? (
            <p className="mt-0.5 text-xs font-medium text-[var(--text-muted)] tabular-nums">
              {summary.missedCount} missed
            </p>
          ) : null}
        </div>

        <ProgressRing
          percentage={summary.rate}
          size={92}
          strokeWidth={10}
          label={summary.isFuture ? t('upcoming') : language === 'fr' ? 'Jour' : 'Daily'}
          accentColor={accentColor || 'var(--accent-primary)'}
          valueClassName="text-xl"
        />
      </div>

      <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
        {allEntries.length === 0 ? (
          <div className="rounded-2xl bg-[var(--bg-surface-muted)] px-4 py-6 text-center text-sm text-[var(--text-secondary)]">
            No habits scheduled for this day.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {allEntries.map(({ habit, completed, extra, preStart }) => {
              const categoryObj = categoryByName.get(habit.category);
              const itemColor = habit.color || categoryObj?.color || '';
              const itemIcon =
                habit.icon && habit.icon !== 'none'
                  ? habit.icon
                  : categoryObj?.icon || 'none';
              const statusLabel = completed
                ? extra
                  ? t('bonusDone')
                  : t('completed')
                : preStart
                ? t('beforeStart')
                : summary.isFuture
                ? t('upcoming')
                : t('missed');

              return (
                <div
                  key={habit.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 transition-colors ${
                    completed
                      ? 'bg-[var(--bg-card-done)]'
                      : 'bg-[var(--bg-surface-muted)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      disabled={summary.isFuture && !completed}
                      onClick={() => onToggleDate(habit.id, selectedDateKey)}
                      aria-label={
                        completed
                          ? `Mark ${habit.title} incomplete on ${selectedDateKey}`
                          : `Mark ${habit.title} completed on ${selectedDateKey}`
                      }
                      style={
                        completed && itemColor
                          ? { backgroundColor: itemColor, color: '#101812' }
                          : !completed && itemColor && !summary.isFuture
                          ? { borderColor: itemColor }
                          : undefined
                      }
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors disabled:opacity-45 disabled:pointer-events-none ${
                        completed
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                          : summary.isFuture
                          ? 'border border-[var(--border-subtle)] text-[var(--text-muted)]'
                          : 'border-2 border-[var(--text-muted)]/60 text-transparent hover:border-[var(--accent-primary)]'
                      }`}
                    >
                      {completed ? (
                        <Check className="h-4 w-4" strokeWidth={3} />
                      ) : summary.isFuture ? (
                        <Clock className="h-3.5 w-3.5" strokeWidth={2.2} />
                      ) : (
                        <Check className="h-4 w-4" strokeWidth={3} />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        {itemIcon && itemIcon !== 'none' ? (
                          <span
                            className="shrink-0"
                            style={{ color: itemColor || 'var(--accent-primary)' }}
                          >
                            <HabitIcon
                              iconId={itemIcon}
                              className="h-3.5 w-3.5"
                              strokeWidth={2.2}
                            />
                          </span>
                        ) : null}
                        <span className="truncate text-sm font-semibold text-[var(--text-primary)]">
                          {habit.title}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
                        <span>{habit.goal}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{habit.category}</span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                      completed
                        ? 'text-[var(--accent-primary)]'
                        : summary.isFuture || preStart
                        ? 'text-[var(--text-muted)]'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {completed ? (
                      <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
                    ) : summary.isFuture || preStart ? (
                      <Clock className="h-3.5 w-3.5" strokeWidth={2.2} />
                    ) : (
                      <X className="h-3.5 w-3.5" strokeWidth={2.6} />
                    )}
                    <span>{statusLabel}</span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
