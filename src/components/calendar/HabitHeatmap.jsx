import { useMemo } from 'react';
import {
  getHeatmapWeeks,
  getHeatmapRowLabels,
  getDayCompletionSummary,
  formatShortDateLabel,
} from '../../utils/calendarUtils.js';
import { translate } from '../../utils/i18n.js';

const CELL_CLASSES = {
  0: 'bg-[var(--bg-surface-muted)]',
  1: 'bg-[var(--accent-primary)]/22',
  2: 'bg-[var(--accent-primary)]/45',
  3: 'bg-[var(--accent-primary)]/72',
  4: 'bg-[var(--accent-primary)]',
};

export function HabitHeatmap({
  habits,
  scopedHabitId,
  selectedDateKey,
  accentColor,
  weekStartsOn = 1,
  language = 'en',
  onSelectDate,
}) {
  const t = (key) => translate(language, key);
  const weeks = useMemo(
    () => getHeatmapWeeks(22, new Date(), weekStartsOn),
    [weekStartsOn]
  );
  const rowLabels = useMemo(
    () => getHeatmapRowLabels(weekStartsOn, language),
    [weekStartsOn, language]
  );
  const summariesByDate = useMemo(() => {
    const map = new Map();
    weeks.forEach((week) => {
      week.days.forEach((day) => {
        map.set(
          day.dateKey,
          getDayCompletionSummary(habits, day.dateKey, scopedHabitId)
        );
      });
    });
    return map;
  }, [weeks, habits, scopedHabitId]);

  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {language === 'fr' ? 'Carte d’activité' : 'Habit heatmap'}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {language === 'fr'
              ? 'Activité des 22 dernières semaines. Touchez un carré pour voir le jour.'
              : 'Activity over the last 22 weeks. Select a square to inspect that day.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <span>{t('less')}</span>
          {[0, 1, 2, 3, 4].map((level) => (
            <span
              key={level}
              className={`h-3 w-3 rounded-[4px] ${CELL_CLASSES[level]}`}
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
          <span>{t('more')}</span>
        </div>
      </div>

      <div className="mt-5 overflow-x-auto no-scrollbar pb-1">
        <div className="inline-flex flex-col gap-1.5 min-w-full">
          <div className="flex gap-1.5 pl-6">
            {weeks.map((week) => (
              <div
                key={`label-${week.id}`}
                className="w-7 sm:w-8 shrink-0 text-[10px] font-semibold text-[var(--text-muted)]"
              >
                {week.monthLabel}
              </div>
            ))}
          </div>

          {rowLabels.map((rowLabel, rowIndex) => (
            <div key={`row-${rowIndex}`} className="flex items-center gap-1.5">
              <div className="w-4.5 shrink-0 text-center text-[10px] font-semibold text-[var(--text-muted)]">
                {rowLabel}
              </div>
              {weeks.map((week) => {
                const day = week.days[rowIndex];
                const summary = summariesByDate.get(day.dateKey);
                const isSelected = day.dateKey === selectedDateKey;
                const customBg =
                  accentColor && summary.level > 0 && !day.isFuture
                    ? summary.level === 4
                      ? accentColor
                      : `color-mix(in srgb, ${accentColor} ${summary.level * 24}%, transparent)`
                    : undefined;

                const titleText = day.isFuture
                  ? `${formatShortDateLabel(day.dateKey)} · Upcoming`
                  : `${formatShortDateLabel(day.dateKey)} · ${summary.completedCount}/${summary.scheduledCount} completed (${summary.rate}%)`;

                return (
                  <button
                    key={day.dateKey}
                    type="button"
                    title={titleText}
                    aria-label={titleText}
                    onClick={() => onSelectDate(day.dateKey)}
                    style={customBg ? { backgroundColor: customBg } : undefined}
                    className={`h-7 w-7 sm:h-8 sm:w-8 shrink-0 rounded-[9px] transition-transform hover:scale-105 ${
                      day.isFuture
                        ? 'bg-transparent border border-[var(--border-subtle)]/70'
                        : CELL_CLASSES[summary.level]
                    } ${
                      isSelected
                        ? 'ring-2 ring-[var(--accent-primary)] ring-offset-1 ring-offset-[var(--bg-surface)]'
                        : day.isToday
                        ? 'ring-1 ring-[var(--accent-streak)]'
                        : ''
                    }`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
