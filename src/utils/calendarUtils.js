import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths,
  subMonths,
  addDays,
  subWeeks,
  format,
  isSameMonth,
  isToday,
  isAfter,
  startOfDay,
  getMonth,
} from 'date-fns';
import {
  DATE_KEY_FORMAT,
  parseDateKey,
  getTodayDate,
} from './dateUtils.js';
import {
  getDayCompletionSummary,
  getCompletionLevel,
} from './habitMetrics.js';

export { getDayCompletionSummary, getCompletionLevel };

export function getCalendarWeekdays(weekStartsOn = 1, language = 'en') {
  if (language === 'fr') {
    return weekStartsOn === 0
      ? ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam']
      : ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  }
  return weekStartsOn === 0
    ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
}

export function getHeatmapRowLabels(weekStartsOn = 1, language = 'en') {
  if (language === 'fr') {
    return weekStartsOn === 0
      ? ['D', 'L', 'M', 'M', 'J', 'V', 'S']
      : ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  }
  return weekStartsOn === 0
    ? ['S', 'M', 'T', 'W', 'T', 'F', 'S']
    : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
}

export function getMonthCalendarDays(
  monthDate,
  referenceDate = new Date(),
  weekStartsOn = 1
) {
  const startDay = weekStartsOn === 0 ? 0 : 1;
  const today = startOfDay(referenceDate);
  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthDate);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: startDay });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: startDay });

  return eachDayOfInterval({ start: gridStart, end: gridEnd }).map((date) => ({
    date,
    dateKey: format(date, DATE_KEY_FORMAT),
    dayNumber: format(date, 'd'),
    isCurrentMonth: isSameMonth(date, monthDate),
    isToday: isToday(date),
    isFuture: isAfter(startOfDay(date), today),
  }));
}

export function getNextMonth(monthDate) {
  return addMonths(monthDate, 1);
}

export function getPreviousMonth(monthDate) {
  return subMonths(monthDate, 1);
}

export function formatMonthTitle(monthDate) {
  return format(monthDate, 'MMMM yyyy');
}

export function formatSelectedDateTitle(dateKey) {
  return format(parseDateKey(dateKey), 'EEEE, MMM d, yyyy');
}

export function formatShortDateLabel(dateKey) {
  return format(parseDateKey(dateKey), 'd MMM yyyy');
}

export function getMonthSummary(
  habits,
  monthDate,
  scopedHabitId = 'all',
  referenceDate = getTodayDate()
) {
  const today = startOfDay(referenceDate);
  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthDate);
  const effectiveEnd = isAfter(monthEnd, today) ? today : monthEnd;

  if (isAfter(monthStart, today)) {
    return {
      completedDays: 0,
      totalCheckIns: 0,
      completedOnScheduled: 0,
      scheduledCount: 0,
      averageRate: 0,
    };
  }

  const days = eachDayOfInterval({ start: monthStart, end: effectiveEnd });
  let scheduledCount = 0;
  let completedOnScheduled = 0;
  let totalCheckIns = 0;
  let completedDays = 0;

  days.forEach((date) => {
    const key = format(date, DATE_KEY_FORMAT);
    const summary = getDayCompletionSummary(habits, key, scopedHabitId, today);
    scheduledCount += summary.scheduledCount;
    completedOnScheduled += summary.completedCount;
    totalCheckIns += summary.totalLoggedCount;
    if (summary.scheduledCount > 0 && summary.completedCount === summary.scheduledCount) {
      completedDays += 1;
    }
  });

  const averageRate =
    scheduledCount > 0
      ? Math.round((completedOnScheduled / scheduledCount) * 100)
      : 0;

  return {
    completedDays,
    totalCheckIns,
    completedOnScheduled,
    scheduledCount,
    averageRate,
  };
}

export function getHeatmapWeeks(
  weeksCount = 22,
  endDate = new Date(),
  weekStartsOn = 1
) {
  const startDay = weekStartsOn === 0 ? 0 : 1;
  const today = startOfDay(endDate);
  const currentWeekStart = startOfWeek(today, { weekStartsOn: startDay });
  const firstWeekStart = subWeeks(currentWeekStart, weeksCount - 1);
  const weeks = [];
  let lastMonth = -1;

  for (let weekIndex = 0; weekIndex < weeksCount; weekIndex += 1) {
    const weekStart = addDays(firstWeekStart, weekIndex * 7);
    const days = [];
    let monthLabel = '';

    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const date = addDays(weekStart, dayIndex);
      const monthIndex = getMonth(date);
      if ((dayIndex === 0 && monthIndex !== lastMonth) || (weekIndex === 0 && dayIndex === 0)) {
        monthLabel = format(date, 'MMM');
        lastMonth = monthIndex;
      }
      days.push({
        date,
        dateKey: format(date, DATE_KEY_FORMAT),
        isToday: isSameDayLocal(date, today),
        isFuture: isAfter(startOfDay(date), today),
      });
    }

    weeks.push({
      id: format(weekStart, DATE_KEY_FORMAT),
      monthLabel,
      days,
    });
  }

  return weeks;
}

function isSameDayLocal(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
