import {
  addWeeks,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  subMonths,
  startOfMonth,
  format,
  startOfDay,
  isAfter,
  subDays,
  differenceInCalendarDays,
} from 'date-fns';
import {
  DATE_KEY_FORMAT,
  parseDateKey,
  getTodayKey,
  getUniqueValidDateKeys,
  getEffectiveHabitStartKey,
} from './dateUtils.js';
import {
  getOverallStreaks,
  getHabitCurrentStreak,
  getHabitBestStreak,
  getHabitPeriodStats,
  getDayCompletionSummary,
} from './habitMetrics.js';
import { getMonthSummary } from './calendarUtils.js';

export function getHabitLifetimeStats(habit, referenceDate = new Date()) {
  const today = startOfDay(referenceDate);
  const todayKey = getTodayKey(today);
  const validDates = getUniqueValidDateKeys(habit.completedDates, todayKey);
  const rawStart = parseDateKey(getEffectiveHabitStartKey(habit, today));
  const spanDays = Math.min(3650, Math.max(0, differenceInCalendarDays(today, rawStart)));
  const start = subDays(today, spanDays);
  const period = getHabitPeriodStats(habit, start, today, today);

  return {
    scheduledCount: period.scheduledCount,
    completedOnScheduled: period.completedOnScheduled,
    totalCompleted: validDates.length,
    rate: period.rate,
    currentStreak: getHabitCurrentStreak(validDates, habit, today),
    bestStreak: getHabitBestStreak(validDates, habit, today),
  };
}

export function getOverviewStats(habits, referenceDate = new Date()) {
  const totalHabits = habits.length;
  if (totalHabits === 0) {
    return {
      totalHabits: 0,
      totalCheckIns: 0,
      overallRate: 0,
      currentStreak: 0,
      bestStreak: 0,
    };
  }

  let totalCheckIns = 0;
  let totalScheduled = 0;
  let totalCompletedOnScheduled = 0;

  habits.forEach((habit) => {
    const stats = getHabitLifetimeStats(habit, referenceDate);
    totalCheckIns += stats.totalCompleted;
    totalScheduled += stats.scheduledCount;
    totalCompletedOnScheduled += stats.completedOnScheduled;
  });

  const overallRate =
    totalScheduled > 0
      ? Math.round((totalCompletedOnScheduled / totalScheduled) * 100)
      : 0;
  const streaks = getOverallStreaks(habits, referenceDate);

  return {
    totalHabits,
    totalCheckIns,
    overallRate,
    currentStreak: streaks.current,
    bestStreak: streaks.best,
  };
}

export function getWeekComparisonData(
  habits,
  weekOffset = 0,
  referenceDate = new Date(),
  weekStartsOn = 1
) {
  const startDay = weekStartsOn === 0 ? 0 : 1;
  const todayStart = startOfDay(referenceDate);
  const target = addWeeks(todayStart, weekOffset);
  const weekStart = startOfWeek(target, { weekStartsOn: startDay });
  const weekEnd = endOfWeek(target, { weekStartsOn: startDay });
  const intervalDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  const todayKey = getTodayKey(todayStart);

  let totalScheduled = 0;
  let totalCompleted = 0;

  const days = intervalDays.map((date) => {
    const dateKey = format(date, DATE_KEY_FORMAT);
    const summary = getDayCompletionSummary(habits, dateKey, 'all', todayStart);
    const isFuture = isAfter(startOfDay(date), todayStart);

    if (!isFuture) {
      totalScheduled += summary.scheduledCount;
      totalCompleted += summary.completedCount;
    }

    return {
      dateKey,
      day: format(date, 'EEE'),
      fullLabel: format(date, 'EEE, MMM d'),
      completed: summary.completedCount,
      scheduled: summary.scheduledCount,
      rate: summary.rate,
      isFuture,
      isToday: dateKey === todayKey,
    };
  });

  const averageRate =
    totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;

  const sameYear = weekStart.getFullYear() === weekEnd.getFullYear();
  const label = sameYear
    ? `${format(weekStart, 'MMM d')} – ${format(weekEnd, 'MMM d, yyyy')}`
    : `${format(weekStart, 'MMM d, yyyy')} – ${format(weekEnd, 'MMM d, yyyy')}`;

  return {
    label,
    days,
    totalCompleted,
    totalScheduled,
    averageRate,
  };
}

export function getLastSixMonthsData(habits, referenceDate = new Date()) {
  const today = startOfDay(referenceDate);
  const currentMonthStart = startOfMonth(today);
  const months = [];

  for (let i = 5; i >= 0; i -= 1) {
    const monthStart = subMonths(currentMonthStart, i);
    const summary = getMonthSummary(habits, monthStart, 'all', today);

    months.push({
      key: format(monthStart, 'yyyy-MM'),
      month: format(monthStart, 'MMM'),
      fullMonth: format(monthStart, 'MMMM yyyy'),
      checkIns: summary.totalCheckIns,
      completedOnScheduled: summary.completedOnScheduled,
      scheduled: summary.scheduledCount,
      rate: summary.averageRate,
      isCurrent: i === 0,
    });
  }

  return months;
}

export function getMonthlyAverageRate(monthsData = []) {
  const relevantMonths = monthsData.filter((item) => item.scheduled > 0);
  if (relevantMonths.length === 0) {
    return 0;
  }
  const sumRates = relevantMonths.reduce((sum, item) => sum + item.rate, 0);
  return Math.round(sumRates / relevantMonths.length);
}

export function getHabitComparisonData(habits, categoryFilter = 'All', referenceDate = new Date()) {
  const filtered =
    categoryFilter === 'All'
      ? habits
      : categoryFilter === 'Uncategorized'
      ? habits.filter((habit) => !habit.category || habit.category === 'Uncategorized')
      : habits.filter((habit) => habit.category === categoryFilter);

  const items = filtered.map((habit) => {
    const stats = getHabitLifetimeStats(habit, referenceDate);
    return {
      id: habit.id,
      title: habit.title,
      category: habit.category || 'Uncategorized',
      color: habit.color || '',
      icon: habit.icon || 'none',
      ...stats,
    };
  });

  items.sort((a, b) => {
    if (b.rate !== a.rate) {
      return b.rate - a.rate;
    }
    if (b.totalCompleted !== a.totalCompleted) {
      return b.totalCompleted - a.totalCompleted;
    }
    return a.title.localeCompare(b.title);
  });

  const totalScheduled = items.reduce((sum, item) => sum + item.scheduledCount, 0);
  const totalCompleted = items.reduce((sum, item) => sum + item.completedOnScheduled, 0);
  const groupRate =
    totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0;

  return {
    items,
    groupRate,
  };
}
