import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  getCalendarWeekdays,
  getMonthCalendarDays,
  formatMonthTitle,
  getDayCompletionSummary,
} from '../../utils/calendarUtils.js';
import { translate } from '../../utils/i18n.js';

const LEVEL_STYLES = {
  0: 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]',
  1: 'bg-[var(--accent-primary)]/20 text-[var(--text-primary)]',
  2: 'bg-[var(--accent-primary)]/40 text-[var(--text-primary)]',
  3: 'bg-[var(--accent-primary)]/68 text-[var(--accent-primary-ink)]',
  4: 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]',
};

export function MonthlyCalendar({
  currentMonth,
  selectedDateKey,
  habits,
  scopedHabitId,
  accentColor,
  weekStartsOn = 1,
  language = 'en',
  onPrevMonth,
  onNextMonth,
  onJumpToday,
  onSelectDate,
}) {
  const t = (key) => translate(language, key);
  const days = useMemo(
    () => getMonthCalendarDays(currentMonth, new Date(), weekStartsOn),
    [currentMonth, weekStartsOn]
  );
  const weekdays = useMemo(
    () => getCalendarWeekdays(weekStartsOn, language),
    [weekStartsOn, language]
  );
  const summariesByDate = useMemo(() => {
    const map = new Map();
    days.forEach((day) => {
      map.set(
        day.dateKey,
        getDayCompletionSummary(habits, day.dateKey, scopedHabitId)
      );
    });
    return map;
  }, [days, habits, scopedHabitId]);
  const todayMonthTitle = formatMonthTitle(new Date());
  const viewingMonthTitle = formatMonthTitle(currentMonth);
  const isCurrentMonthShown = viewingMonthTitle === todayMonthTitle;

  const getCellStyle = (level, isCurrentMonth) => {
    if (!isCurrentMonth || level === 0 || !accentColor) {
      return undefined;
    }
    const alphaByLevel = { 1: 0.22, 2: 0.42, 3: 0.7, 4: 1 };
    const opacity = alphaByLevel[level] || 0;
    return {
      backgroundColor: accentColor,
      opacity: opacity === 1 ? 1 : undefined,
      color: level >= 3 ? '#101812' : 'var(--text-primary)',
    };
  };

  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {viewingMonthTitle}
        </h2>

        <div className="flex items-center gap-2 shrink-0">
          {!isCurrentMonthShown ? (
            <button
              type="button"
              onClick={onJumpToday}
              className="h-9 rounded-full bg-[var(--bg-surface-muted)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-primary-soft)] transition-colors whitespace-nowrap shrink-0"
            >
              {t('today')}
            </button>
          ) : null}

          <button
            type="button"
            onClick={onPrevMonth}
            aria-label="Previous month"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2.4} />
          </button>

          <button
            type="button"
            onClick={onNextMonth}
            aria-label="Next month"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-7 gap-1 sm:gap-2">
        {weekdays.map((weekday, idx) => (
          <div
            key={`${weekday}-${idx}`}
            className="pb-1.5 text-center text-[10px] sm:text-[11px] font-semibold text-[var(--text-muted)] truncate"
          >
            {weekday}
          </div>
        ))}

        {days.map((day) => {
          const summary = summariesByDate.get(day.dateKey);
          const isSelected = day.dateKey === selectedDateKey;
          const levelClass = !day.isCurrentMonth
            ? 'bg-transparent text-[var(--text-muted)]/40 hover:bg-[var(--bg-surface-muted)]/50'
            : summary.isFuture && summary.totalLoggedCount === 0
            ? 'bg-[var(--bg-surface-muted)]/45 text-[var(--text-muted)]'
            : LEVEL_STYLES[summary.level];

          const useCustomBg = day.isCurrentMonth && summary.level > 0 && accentColor;

          const customOpacity = useCustomBg
            ? summary.level === 1
              ? 'color-mix(in srgb, ' + accentColor + ' 24%, transparent)'
              : summary.level === 2
              ? 'color-mix(in srgb, ' + accentColor + ' 45%, transparent)'
              : summary.level === 3
              ? 'color-mix(in srgb, ' + accentColor + ' 72%, transparent)'
              : accentColor
            : undefined;

          const ariaLabel = `${day.dateKey}, ${summary.completedCount} of ${summary.scheduledCount} completed`;

          return (
            <button
              key={day.dateKey}
              type="button"
              onClick={() => onSelectDate(day.dateKey)}
              aria-label={ariaLabel}
              aria-pressed={isSelected}
              style={
                useCustomBg
                  ? {
                      ...getCellStyle(summary.level, day.isCurrentMonth),
                      backgroundColor: customOpacity,
                    }
                  : undefined
              }
              className={`relative flex min-h-[46px] sm:min-h-[64px] min-w-0 flex-col items-center justify-between rounded-xl sm:rounded-2xl p-1 sm:p-2 text-center transition-transform active:scale-[0.97] ${levelClass} ${
                isSelected
                  ? 'ring-2 ring-[var(--accent-primary)] ring-offset-2 ring-offset-[var(--bg-surface)]'
                  : day.isToday
                  ? 'ring-1 ring-[var(--accent-streak)]'
                  : ''
              }`}
            >
              <span className="text-xs sm:text-sm font-bold leading-none tabular-nums">
                {day.dayNumber}
              </span>

              {day.isCurrentMonth && summary.scheduledCount > 0 && !summary.isFuture ? (
                <span
                  className={`text-[10px] font-semibold leading-none tabular-nums ${
                    summary.level >= 3
                      ? 'opacity-85'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {summary.completedCount}/{summary.scheduledCount}
                </span>
              ) : day.isCurrentMonth && summary.totalLoggedCount > 0 ? (
                <span className="text-[10px] font-semibold leading-none tabular-nums">
                  {summary.totalLoggedCount}
                </span>
              ) : day.isToday ? (
                <span className="text-[8px] sm:text-[9px] font-semibold leading-none text-[var(--accent-streak)] truncate max-w-full">
                  {t('today')}
                </span>
              ) : (
                <span className="h-[10px]" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          <span>{t('less')}</span>
          <div className="flex items-center gap-1">
            {[0, 1, 2, 3, 4].map((level) => (
              <span
                key={level}
                className={`h-3.5 w-3.5 rounded-sm ${LEVEL_STYLES[level]}`}
                style={
                  accentColor && level > 0
                    ? {
                        backgroundColor:
                          level === 4
                            ? accentColor
                            : `color-mix(in srgb, ${accentColor} ${level * 24}%, transparent)`,
                      }
                    : undefined
                }
              />
            ))}
          </div>
          <span>{t('more')}</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-1 ring-[var(--accent-streak)]" />
            <span>{t('today')}</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm ring-2 ring-[var(--accent-primary)]" />
            <span>{language === 'fr' ? 'Sélection' : 'Selected'}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
