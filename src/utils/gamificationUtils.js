import { getTodayKey, getUniqueValidDateKeys } from './dateUtils.js';
import { getOverallStreaks } from './habitMetrics.js';
import { getHabitLifetimeStats } from './statisticsUtils.js';

export function calculateHabitXp(goalValue, goalUnit) {
  const amount = Number(goalValue);
  const value = Number.isFinite(amount) && amount > 0 ? amount : 1;

  if (goalUnit === 'liters') {
    if (value >= 3) {
      return 50;
    }
    if (value >= 2) {
      return 35;
    }
    if (value >= 1) {
      return 25;
    }
    return 15;
  }

  if (goalUnit === 'pages') {
    if (value >= 50) {
      return 60;
    }
    if (value >= 25) {
      return 40;
    }
    if (value >= 10) {
      return 25;
    }
    return 15;
  }

  if (value >= 60) {
    return 60;
  }
  if (value >= 30) {
    return 40;
  }
  if (value >= 15) {
    return 25;
  }
  return 15;
}

export function getXpRequiredForLevel(level) {
  const safeLevel = Math.max(1, Math.floor(level));
  return 100 + (safeLevel - 1) * 50;
}

export function getLevelProgress(totalXp = 0) {
  const safeXp = Math.max(0, Math.round(totalXp));
  let level = 1;
  let remaining = safeXp;
  let required = getXpRequiredForLevel(level);

  while (remaining >= required) {
    remaining -= required;
    level += 1;
    required = getXpRequiredForLevel(level);
  }

  const progressPct = Math.round((remaining / required) * 100);

  return {
    totalXp: safeXp,
    level,
    xpIntoLevel: remaining,
    xpForNext: required,
    xpRemaining: required - remaining,
    progressPct,
  };
}

export function buildRewardKey(habitId, dateKey) {
  return `${habitId}:${dateKey}`;
}

export function sumXpRewards(xpRewards = {}) {
  return Object.values(xpRewards).reduce((sum, amount) => {
    const numeric = Number(amount);
    return Number.isFinite(numeric) && numeric > 0 ? sum + numeric : sum;
  }, 0);
}

export function getTodayXpFromRewards(xpRewards = {}, todayKey = getTodayKey()) {
  const suffix = `:${todayKey}`;
  return Object.entries(xpRewards).reduce((sum, [key, amount]) => {
    if (!key.endsWith(suffix)) {
      return sum;
    }
    const numeric = Number(amount);
    return Number.isFinite(numeric) && numeric > 0 ? sum + numeric : sum;
  }, 0);
}

export function reconcileXpRewards(habits = [], existingRewards = {}, referenceDate = new Date()) {
  const todayKey = getTodayKey(referenceDate);
  const nextRewards = {};

  habits.forEach((habit) => {
    const habitXp = habit.xp || calculateHabitXp(habit.goalValue, habit.goalUnit);
    const validDates = getUniqueValidDateKeys(habit.completedDates, todayKey);
    validDates.forEach((dateKey) => {
      const rewardKey = buildRewardKey(habit.id, dateKey);
      const existing = Number(existingRewards[rewardKey]);
      nextRewards[rewardKey] =
        Number.isFinite(existing) && existing > 0 ? existing : habitXp;
    });
  });

  return nextRewards;
}

export const ACHIEVEMENT_DEFINITIONS = [
  {
    id: 'first-habit',
    title: 'First Habit',
    description: 'Create your first habit to begin tracking.',
    icon: 'plus-circle',
    target: 1,
    unit: 'habit',
  },
  {
    id: 'first-step',
    title: 'First Step',
    description: 'Complete your first habit check-in.',
    icon: 'check-circle',
    target: 1,
    unit: 'completion',
  },
  {
    id: 'streak-3',
    title: '3-Day Streak',
    description: 'Reach a 3-day streak on any habit.',
    icon: 'flame',
    target: 3,
    unit: 'days',
  },
  {
    id: 'streak-7',
    title: '7-Day Streak',
    description: 'Stay consistent for 7 days in a row.',
    icon: 'zap',
    target: 7,
    unit: 'days',
  },
  {
    id: 'streak-30',
    title: '30-Day Streak',
    description: 'Maintain a 30-day streak on any habit.',
    icon: 'crown',
    target: 30,
    unit: 'days',
  },
  {
    id: 'consistency-master',
    title: 'Consistency Master',
    description: 'Reach 90% overall historical consistency.',
    icon: 'target',
    target: 90,
    unit: '%',
  },
  {
    id: 'habit-collector',
    title: 'Habit Collector',
    description: 'Build a routine with 5 active habits.',
    icon: 'layers',
    target: 5,
    unit: 'habits',
  },
];

export function getAchievementMetrics(habits = [], referenceDate = new Date()) {
  if (habits.length === 0) {
    return {
      habitCount: 0,
      totalCompleted: 0,
      overallRate: 0,
      bestStreak: 0,
    };
  }

  let totalCompleted = 0;
  let totalScheduled = 0;
  let totalCompletedOnScheduled = 0;
  let maxHabitBestStreak = 0;

  habits.forEach((habit) => {
    const stats = getHabitLifetimeStats(habit, referenceDate);
    totalCompleted += stats.totalCompleted;
    totalScheduled += stats.scheduledCount;
    totalCompletedOnScheduled += stats.completedOnScheduled;
    if (stats.bestStreak > maxHabitBestStreak) {
      maxHabitBestStreak = stats.bestStreak;
    }
  });

  const overallStreaks = getOverallStreaks(habits, referenceDate);
  const overallRate =
    totalCompleted > 0 && totalScheduled > 0
      ? Math.round((totalCompletedOnScheduled / totalScheduled) * 100)
      : 0;

  return {
    habitCount: habits.length,
    totalCompleted,
    overallRate,
    bestStreak: Math.max(overallStreaks.best, maxHabitBestStreak),
  };
}

export function getAchievementCurrentValue(id, metrics) {
  switch (id) {
    case 'first-habit':
      return metrics.habitCount;
    case 'first-step':
      return metrics.totalCompleted;
    case 'streak-3':
    case 'streak-7':
    case 'streak-30':
      return metrics.bestStreak;
    case 'consistency-master':
      return metrics.overallRate;
    case 'habit-collector':
      return metrics.habitCount;
    default:
      return 0;
  }
}

export function getAchievementsStatus(
  habits = [],
  unlockedList = [],
  referenceDate = new Date()
) {
  const unlockedMap = new Map();
  unlockedList.forEach((entry) => {
    if (entry?.id && !unlockedMap.has(entry.id)) {
      unlockedMap.set(entry.id, entry);
    }
  });

  const metrics = getAchievementMetrics(habits, referenceDate);

  return ACHIEVEMENT_DEFINITIONS.map((def) => {
    const rawCurrent = getAchievementCurrentValue(def.id, metrics);
    const unlockedEntry = unlockedMap.get(def.id) || null;
    const isConditionMet =
      def.id === 'consistency-master'
        ? metrics.totalCompleted > 0 && rawCurrent >= def.target
        : rawCurrent >= def.target;
    const unlocked = Boolean(unlockedEntry) || isConditionMet;
    const current = unlocked ? def.target : Math.min(rawCurrent, def.target);
    const progressPct = Math.round((current / def.target) * 100);

    return {
      ...def,
      current,
      rawCurrent,
      progressPct,
      unlocked,
      unlockedAt: unlockedEntry?.unlockedAt || null,
    };
  });
}

export function collectNewUnlocks(
  habits = [],
  existingUnlocked = [],
  referenceDate = new Date()
) {
  const existingIds = new Set(existingUnlocked.map((entry) => entry.id));
  const statuses = getAchievementsStatus(habits, existingUnlocked, referenceDate);
  const todayKey = getTodayKey(referenceDate);
  const newlyUnlocked = [];

  statuses.forEach((item) => {
    if (item.unlocked && !existingIds.has(item.id)) {
      newlyUnlocked.push({
        id: item.id,
        title: item.title,
        unlockedAt: todayKey,
      });
    }
  });

  return newlyUnlocked;
}
