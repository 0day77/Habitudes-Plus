import { useMemo, useState, useEffect } from 'react';
import { CalendarDays, ArrowLeft } from 'lucide-react';
import { parseISO, startOfMonth } from 'date-fns';
import { useHabitStore } from '../../store/useHabitStore.js';
import { getTodayKey } from '../../utils/dateUtils.js';
import { translate } from '../../utils/i18n.js';
import {
  getNextMonth,
  getPreviousMonth,
  getMonthSummary,
  formatMonthTitle,
} from '../../utils/calendarUtils.js';
import { MonthlyCalendar } from './MonthlyCalendar.jsx';
import { DayHistoryPanel } from './DayHistoryPanel.jsx';
import { HabitHeatmap } from './HabitHeatmap.jsx';
import { HabitIcon } from '../habits/HabitIcon.jsx';

export function CalendarView() {
  const habits = useHabitStore((state) => state.habits);
  const categories = useHabitStore((state) => state.categories);
  const toggleHabitForDate = useHabitStore((state) => state.toggleHabitForDate);
  const setActivePage = useHabitStore((state) => state.setActivePage);
  const preferences = useHabitStore((state) => state.preferences);
  const language = preferences?.language || 'en';
  const weekStartsOn = preferences?.weekStartsOn === 0 ? 0 : 1;
  const defaultCalendarView =
    preferences?.defaultCalendarView === 'heatmap' ? 'heatmap' : 'month';
  const t = (key) => translate(language, key);

  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDateKey, setSelectedDateKey] = useState(() => getTodayKey());
  const [scopedHabitId, setScopedHabitId] = useState('all');
  const [activeView, setActiveView] = useState(defaultCalendarView);

  useEffect(() => {
    setActiveView(defaultCalendarView);
  }, [defaultCalendarView]);

  useEffect(() => {
    if (
      scopedHabitId !== 'all' &&
      !habits.some((habit) => habit.id === scopedHabitId)
    ) {
      setScopedHabitId('all');
    }
  }, [habits, scopedHabitId]);

  const categoryByName = useMemo(() => {
    const map = new Map();
    categories.forEach((category) => {
      map.set(category.name, category);
    });
    return map;
  }, [categories]);

  const scopedHabit = useMemo(() => {
    if (scopedHabitId === 'all') {
      return null;
    }
    return habits.find((habit) => habit.id === scopedHabitId) || null;
  }, [habits, scopedHabitId]);

  const accentColor = useMemo(() => {
    if (!scopedHabit) {
      return '';
    }
    return (
      scopedHabit.color ||
      categoryByName.get(scopedHabit.category)?.color ||
      ''
    );
  }, [scopedHabit, categoryByName]);

  const monthSummary = useMemo(
    () => getMonthSummary(habits, currentMonth, scopedHabitId),
    [habits, currentMonth, scopedHabitId]
  );

  const handleSelectDate = (dateKey) => {
    setSelectedDateKey(dateKey);
    const targetMonth = startOfMonth(parseISO(dateKey));
    if (
      targetMonth.getFullYear() !== currentMonth.getFullYear() ||
      targetMonth.getMonth() !== currentMonth.getMonth()
    ) {
      setCurrentMonth(targetMonth);
    }
  };

  const handleJumpToday = () => {
    const todayKey = getTodayKey();
    setSelectedDateKey(todayKey);
    setCurrentMonth(startOfMonth(new Date()));
  };

  if (habits.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-4xl sm:text-[42px] font-bold leading-none tracking-tight text-[var(--text-primary)]">
            {t('calendar')}
          </h1>
          <p className="mt-2.5 text-sm font-medium text-[var(--text-secondary)]">
            Track monthly completion history and long-term habit consistency.
          </p>
        </div>

        <div className="max-w-2xl rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center sm:px-10 sm:py-16">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
            <CalendarDays className="h-7 w-7" strokeWidth={2} />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t('noHistoryYet')}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
            Add your first habit on the Dashboard to start building your monthly calendar and heatmap.
          </p>
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 text-sm font-semibold text-[var(--accent-primary-ink)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2.4} />
            <span>{t('goToDashboard')}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-4xl sm:text-[42px] font-bold leading-none tracking-tight text-[var(--text-primary)]">
            {t('calendar')}
          </h1>
          <p className="mt-2.5 text-sm font-medium text-[var(--text-secondary)] tabular-nums">
            <span>{formatMonthTitle(currentMonth)}</span>
            <span aria-hidden="true" className="mx-2 text-[var(--text-muted)]">
              ·
            </span>
            <span>{monthSummary.totalCheckIns} {t('checkIns')}</span>
            <span aria-hidden="true" className="mx-2 text-[var(--text-muted)]">
              ·
            </span>
            <span>{monthSummary.averageRate}% {t('monthlyRate')}</span>
          </p>
        </div>

        <div
          role="group"
          aria-label="Calendar view mode"
          className="inline-flex items-center self-start sm:self-auto rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-1 gap-1 shrink-0"
        >
          <button
            type="button"
            onClick={() => setActiveView('month')}
            className={`h-9 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'month'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t('monthlyView')}
          </button>
          <button
            type="button"
            onClick={() => setActiveView('heatmap')}
            className={`h-9 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'heatmap'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t('heatmapView')}
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Filter calendar by habit"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={scopedHabitId === 'all'}
          onClick={() => setScopedHabitId('all')}
          className={`h-10 rounded-full px-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
            scopedHabitId === 'all'
              ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
              : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
          }`}
        >
          All habits
        </button>

        {habits.map((habit) => {
          const isActive = scopedHabitId === habit.id;
          const categoryObj = categoryByName.get(habit.category);
          const itemColor = habit.color || categoryObj?.color || '';
          const itemIcon =
            habit.icon && habit.icon !== 'none'
              ? habit.icon
              : categoryObj?.icon || 'none';

          return (
            <button
              key={habit.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setScopedHabitId(habit.id)}
              style={
                isActive && itemColor
                  ? { backgroundColor: itemColor, color: '#101812' }
                  : undefined
              }
              className={`inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
              }`}
            >
              {itemIcon && itemIcon !== 'none' ? (
                <HabitIcon
                  iconId={itemIcon}
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={2.3}
                />
              ) : null}
              <span>{habit.title}</span>
            </button>
          );
        })}
      </div>

      {activeView === 'heatmap' ? (
        <>
          <HabitHeatmap
            habits={habits}
            scopedHabitId={scopedHabitId}
            selectedDateKey={selectedDateKey}
            accentColor={accentColor}
            weekStartsOn={weekStartsOn}
            language={language}
            onSelectDate={handleSelectDate}
          />

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.85fr)] xl:items-start">
            <MonthlyCalendar
              currentMonth={currentMonth}
              selectedDateKey={selectedDateKey}
              habits={habits}
              scopedHabitId={scopedHabitId}
              accentColor={accentColor}
              weekStartsOn={weekStartsOn}
              language={language}
              onPrevMonth={() => setCurrentMonth((prev) => getPreviousMonth(prev))}
              onNextMonth={() => setCurrentMonth((prev) => getNextMonth(prev))}
              onJumpToday={handleJumpToday}
              onSelectDate={handleSelectDate}
            />

            <DayHistoryPanel
              selectedDateKey={selectedDateKey}
              habits={habits}
              categoryByName={categoryByName}
              scopedHabitId={scopedHabitId}
              accentColor={accentColor}
              language={language}
              onToggleDate={toggleHabitForDate}
            />
          </div>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.85fr)] xl:items-start">
            <MonthlyCalendar
              currentMonth={currentMonth}
              selectedDateKey={selectedDateKey}
              habits={habits}
              scopedHabitId={scopedHabitId}
              accentColor={accentColor}
              weekStartsOn={weekStartsOn}
              language={language}
              onPrevMonth={() => setCurrentMonth((prev) => getPreviousMonth(prev))}
              onNextMonth={() => setCurrentMonth((prev) => getNextMonth(prev))}
              onJumpToday={handleJumpToday}
              onSelectDate={handleSelectDate}
            />

            <DayHistoryPanel
              selectedDateKey={selectedDateKey}
              habits={habits}
              categoryByName={categoryByName}
              scopedHabitId={scopedHabitId}
              accentColor={accentColor}
              language={language}
              onToggleDate={toggleHabitForDate}
            />
          </div>

          <HabitHeatmap
            habits={habits}
            scopedHabitId={scopedHabitId}
            selectedDateKey={selectedDateKey}
            accentColor={accentColor}
            weekStartsOn={weekStartsOn}
            language={language}
            onSelectDate={handleSelectDate}
          />
        </>
      )}
    </div>
  );
}
