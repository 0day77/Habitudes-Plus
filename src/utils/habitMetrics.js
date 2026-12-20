import {
  differenceInCalendarDays,
  eachDayOfInterval,
  addDays,
  subDays,
  startOfDay,
} from 'date-fns';
import {
  getPastDateKeys,
  getTodayKey,
  toDateKey,
  parseDateKey,
  getUniqueValidDateKeys,
  isFutureDateKey,
  getEffectiveHabitStartKey,
  isHabitScheduledOnDate,
} from './dateUtils.js';

export function getHabitCurrentStreak(
  completedDates = [],
  habit = null,
  referenceDate = new Date()
) {
  const today = startOfDay(referenceDate);
  const todayKey = getTodayKey(today);
  const validDates = getUniqueValidDateKeys(completedDates, todayKey);
  const completedSet = new Set(validDates);

  if (completedSet.size === 0) {
    return 0;
  }

  let cursor = today;
  let streak = 0;

  if (!completedSet.has(toDateKey(cursor))) {
    cursor = subDays(cursor, 1);
    while (
      habit &&
      !isHabitScheduledOnDate(habit, cursor) &&
      differenceInCalendarDays(today, cursor) <= 7
    ) {
      if (completedSet.has(toDateKey(cursor))) {
        break;
      }
      cursor = subDays(cursor, 1);
    }
    if (!completedSet.has(toDateKey(cursor))) {
      return 0;
    }
  }

  let scanned = 0;
  while (scanned <= 3650) {
    const key = toDateKey(cursor);
    if (habit && !isHabitScheduledOnDate(habit, cursor)) {
      if (completedSet.has(key)) {
        streak += 1;
      }
      cursor = subDays(cursor, 1);
      scanned += 1;
      continue;
    }
    if (completedSet.has(key)) {
      streak += 1;
      cursor = subDays(cursor, 1);
      scanned += 1;
    } else {
      break;
    }
  }

  return streak;
}

export function getHabitBestStreak(
  completedDates = [],
  habit = null,
  referenceDate = new Date()
) {
  const todayKey = getTodayKey(referenceDate);
  const sorted = getUniqueValidDateKeys(completedDates, todayKey);

  if (sorted.length === 0) {
    return 0;
  }

  if (!habit || habit.frequency !== 'weekdays') {
    let best = 1;
    let running = 1;

    for (let i = 1; i < sorted.length; i += 1) {
      const diff = differenceInCalendarDays(
        parseDateKey(sorted[i]),
        parseDateKey(sorted[i - 1])
      );
      if (diff === 1) {
        running += 1;
        if (running > best) {
          best = running;
        }
      } else if (diff > 1) {
        running = 1;
      }
    }
    return best;
  }

  const completedSet = new Set(sorted);
  const start = parseDateKey(sorted[0]);
  const end = parseDateKey(sorted[sorted.length - 1]);
  const span = differenceInCalendarDays(end, start);
  let best = 0;
  let running = 0;

  for (let offset = 0; offset <= span; offset += 1) {
    const currentDate = addDays(start, offset);
    const key = toDateKey(currentDate);
    if (!isHabitScheduledOnDate(habit, currentDate)) {
      if (completedSet.has(key)) {
        running += 1;
        if (running > best) {
          best = running;
        }
      }
      continue;
    }
    if (completedSet.has(key)) {
      running += 1;
      if (running > best) {
        best = running;
      }
    } else {
      running = 0;
    }
  }

  return best;
}

export function getHabitPeriodStats(habit, startDateOrKey, endDateOrKey, referenceDate = new Date()) {
  if (!habit) {
    return {
      scheduledCount: 0,
      completedOnScheduled: 0,
      totalCompleted: 0,
      rate: 0,
    };
  }

  const today = startOfDay(referenceDate);
  const todayKey = getTodayKey(today);
  const rangeStart = parseDateKey(startDateOrKey);
  const requestedEnd = parseDateKey(endDateOrKey);
  const effectiveEnd = requestedEnd > today ? today : requestedEnd;

  if (rangeStart > effectiveEnd) {
    return {
      scheduledCount: 0,
      completedOnScheduled: 0,
      totalCompleted: 0,
      rate: 0,
    };
  }

  const effectiveStartKey = getEffectiveHabitStartKey(habit, today);
  const completedSet = new Set(getUniqueValidDateKeys(habit.completedDates, todayKey));
  const days = eachDayOfInterval({ start: rangeStart, end: effectiveEnd });

  let scheduledCount = 0;
  let completedOnScheduled = 0;
  let totalCompleted = 0;

  days.forEach((date) => {
    const key = toDateKey(date);
    const didComplete = completedSet.has(key);
    if (didComplete) {
      totalCompleted += 1;
    }
    if (key >= effectiveStartKey && isHabitScheduledOnDate(habit, date)) {
      scheduledCount += 1;
      if (didComplete) {
        completedOnScheduled += 1;
      }
    }
  });

  const rate =
    scheduledCount > 0 ? Math.round((completedOnScheduled / scheduledCount) * 100) : 0;

  return {
    scheduledCount,
    completedOnScheduled,
    totalCompleted,
    rate,
  };
}

export function getCompletionLevel(rate, completedCount) {
  if (completedCount <= 0) {
    return 0;
  }
  if (rate >= 100) {
    return 4;
  }
  if (rate >= 67) {
    return 3;
  }
  if (rate >= 34) {
    return 2;
  }
  return 1;
}

export function getDayCompletionSummary(
  habits,
  dateKey,
  scopedHabitId = 'all',
  referenceDate = new Date()
) {
  const normalizedKey = toDateKey(dateKey);
  const today = startOfDay(referenceDate);
  const relevantHabits =
    scopedHabitId && scopedHabitId !== 'all'
      ? habits.filter((habit) => habit.id === scopedHabitId)
      : habits;

  const isFuture = isFutureDateKey(normalizedKey, today);
  const scheduledHabits = [];
  const preStartHabits = [];
  const completedHabits = [];
  const extraCompleted = [];
  const missedHabits = [];

  for (let i = 0; i < relevantHabits.length; i += 1) {
    const habit = relevantHabits[i];
    const scheduled = isHabitScheduledOnDate(habit, normalizedKey);

    if (isFuture) {
      if (scheduled) {
        scheduledHabits.push(habit);
      }
      continue;
    }

    const startKey = getEffectiveHabitStartKey(habit, today);
    const isActive = normalizedKey >= startKey;
    const isDue = isActive && scheduled;
    const completed =
      Array.isArray(habit.completedDates) &&
      habit.completedDates.includes(normalizedKey);

    if (isDue) {
      scheduledHabits.push(habit);
      if (completed) {
        completedHabits.push(habit);
      } else {
        missedHabits.push(habit);
      }
    } else {
      if (!isActive && scheduled) {
        preStartHabits.push(habit);
      }
      if (completed) {
        extraCompleted.push(habit);
      }
    }
  }

  const scheduledCount = scheduledHabits.length;
  const completedCount = completedHabits.length;
  const totalLoggedCount = completedCount + extraCompleted.length;
  const rate =
    !isFuture && scheduledCount > 0
      ? Math.round((completedCount / scheduledCount) * 100)
      : 0;

  return {
    dateKey: normalizedKey,
    isFuture,
    scheduledCount,
    completedCount,
    totalLoggedCount,
    missedCount: missedHabits.length,
    rate,
    level: isFuture ? 0 : getCompletionLevel(rate, totalLoggedCount),
    scheduledHabits,
    preStartHabits,
    completedHabits,
    extraCompleted,
    missedHabits,
  };
}

export function getHabitConsistency(habit, windowDays = 28, referenceDate = new Date()) {
  if (!habit || windowDays <= 0) {
    return 0;
  }
  const today = startOfDay(referenceDate);
  const start = subDays(today, windowDays - 1);
  return getHabitPeriodStats(habit, start, today, today).rate;
}

export function getOverallStreaks(habits, referenceDate = new Date()) {
  if (!habits.length) {
    return { current: 0, best: 0 };
  }

  const todayKey = getTodayKey(referenceDate);
  const activeDatesSet = new Set();

  habits.forEach((habit) => {
    getUniqueValidDateKeys(habit.completedDates, todayKey).forEach((dateKey) => {
      activeDatesSet.add(dateKey);
    });
  });

  if (activeDatesSet.size === 0) {
    return { current: 0, best: 0 };
  }

  const activeDates = [...activeDatesSet].sort();
  const current = getHabitCurrentStreak(activeDates, null, referenceDate);
  const best = getHabitBestStreak(activeDates, null, referenceDate);

  return { current, best };
}

export function getWeeklyChartData(habits, referenceDate = new Date()) {
  const keys = getPastDateKeys(7, referenceDate);
  const todayKey = getTodayKey(referenceDate);

  return keys.map((key) => {
    const summary = getDayCompletionSummary(habits, key, 'all', referenceDate);
    return {
      dateKey: key,
      completed: summary.completedCount,
      total: summary.scheduledCount,
      rate: summary.rate,
      isToday: key === todayKey,
    };
  });
}
