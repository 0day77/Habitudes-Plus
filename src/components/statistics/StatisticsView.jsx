import { useMemo, useState, useEffect } from 'react';
import { BarChart3, ArrowLeft } from 'lucide-react';
import { useHabitStore } from '../../store/useHabitStore.js';
import { UNCATEGORIZED_LABEL } from '../../data/habitOptions.js';
import {
  getOverviewStats,
  getWeekComparisonData,
  getLastSixMonthsData,
  getHabitComparisonData,
} from '../../utils/statisticsUtils.js';
import { StatisticsOverview } from './StatisticsOverview.jsx';
import { WeeklyProgressChart } from './WeeklyProgressChart.jsx';
import { MonthlyComparisonChart } from './MonthlyComparisonChart.jsx';
import { HabitComparisonPanel } from './HabitComparisonPanel.jsx';
import { AchievementsSection } from '../gamification/AchievementsSection.jsx';
import { translate } from '../../utils/i18n.js';

export function StatisticsView() {
  const habits = useHabitStore((state) => state.habits);
  const categories = useHabitStore((state) => state.categories);
  const setActivePage = useHabitStore((state) => state.setActivePage);
  const preferences = useHabitStore((state) => state.preferences);
  const language = preferences?.language || 'en';
  const weekStartsOn = preferences?.weekStartsOn === 0 ? 0 : 1;
  const t = (key) => translate(language, key);

  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categoryByName = useMemo(() => {
    const map = new Map();
    categories.forEach((category) => {
      map.set(category.name, category);
    });
    return map;
  }, [categories]);

  const uncategorizedCount = useMemo(
    () =>
      habits.filter(
        (habit) => !habit.category || habit.category === UNCATEGORIZED_LABEL
      ).length,
    [habits]
  );

  useEffect(() => {
    if (selectedCategory === 'All') {
      return;
    }
    if (selectedCategory === UNCATEGORIZED_LABEL) {
      if (uncategorizedCount === 0) {
        setSelectedCategory('All');
      }
      return;
    }
    if (!categoryByName.has(selectedCategory)) {
      setSelectedCategory('All');
    }
  }, [categoryByName, selectedCategory, uncategorizedCount]);

  const overviewStats = useMemo(() => getOverviewStats(habits), [habits]);
  const weeklyData = useMemo(
    () => getWeekComparisonData(habits, weekOffset, new Date(), weekStartsOn),
    [habits, weekOffset, weekStartsOn]
  );
  const monthlyData = useMemo(() => getLastSixMonthsData(habits), [habits]);
  const comparisonData = useMemo(
    () => getHabitComparisonData(habits, selectedCategory),
    [habits, selectedCategory]
  );

  const filterItems = useMemo(() => {
    const base = [{ value: 'All', label: 'All', count: habits.length }];
    const dynamic = categories.map((category) => ({
      value: category.name,
      label: category.name,
      icon: category.icon,
      color: category.color,
      count: habits.filter((habit) => habit.category === category.name).length,
    }));
    if (uncategorizedCount > 0) {
      dynamic.push({
        value: UNCATEGORIZED_LABEL,
        label: UNCATEGORIZED_LABEL,
        count: uncategorizedCount,
      });
    }
    return [...base, ...dynamic];
  }, [categories, habits, uncategorizedCount]);

  if (habits.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-4xl sm:text-[42px] font-bold leading-none tracking-tight text-[var(--text-primary)]">
            {t('statistics')}
          </h1>
          <p className="mt-2.5 text-sm font-medium text-[var(--text-secondary)]">
            Measure consistency, weekly trends, and habit comparisons over time.
          </p>
        </div>

        <div className="max-w-2xl rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center sm:px-10 sm:py-16">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
            <BarChart3 className="h-7 w-7" strokeWidth={2} />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            {t('noStatsYet')}
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
            Add habits and log completions on the Dashboard to unlock your real progress charts.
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

        <AchievementsSection language={language} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl sm:text-[42px] font-bold leading-none tracking-tight text-[var(--text-primary)]">
          {t('statistics')}
        </h1>
        <p className="mt-2.5 text-sm font-medium text-[var(--text-secondary)] tabular-nums">
          <span>{overviewStats.totalHabits} {overviewStats.totalHabits === 1 ? 'habit' : 'habits'}</span>
          <span aria-hidden="true" className="mx-2 text-[var(--text-muted)]">
            ·
          </span>
          <span>{overviewStats.totalCheckIns} {t('checkIns')}</span>
          <span aria-hidden="true" className="mx-2 text-[var(--text-muted)]">
            ·
          </span>
          <span>{overviewStats.overallRate}%</span>
        </p>
      </div>

      <StatisticsOverview stats={overviewStats} language={language} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <WeeklyProgressChart
          data={weeklyData}
          weekOffset={weekOffset}
          language={language}
          onPrevWeek={() => setWeekOffset((prev) => prev - 1)}
          onNextWeek={() => setWeekOffset((prev) => Math.min(0, prev + 1))}
          onJumpCurrentWeek={() => setWeekOffset(0)}
        />
        <MonthlyComparisonChart data={monthlyData} language={language} />
      </div>

      <HabitComparisonPanel
        filterItems={filterItems}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        comparisonData={comparisonData}
        categoryByName={categoryByName}
        language={language}
      />

      <AchievementsSection language={language} />
    </div>
  );
}
