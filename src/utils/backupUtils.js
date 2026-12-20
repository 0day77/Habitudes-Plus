import {
  HABIT_CATEGORIES,
  HABIT_COLORS,
  GOAL_UNITS,
  UNCATEGORIZED_LABEL,
} from '../data/habitOptions.js';
import {
  getTodayKey,
  isValidDateKey,
  getUniqueValidDateKeys,
} from './dateUtils.js';
import {
  calculateHabitXp,
  reconcileXpRewards,
  sumXpRewards,
  ACHIEVEMENT_DEFINITIONS,
} from './gamificationUtils.js';

export const DEFAULT_PREFERENCES = {
  language: 'en',
  weekStartsOn: 1,
  notificationsEnabled: true,
  defaultCalendarView: 'month',
};

const VALID_UNIT_VALUES = new Set(GOAL_UNITS.map((unit) => unit.value));
const VALID_BADGE_IDS = new Set(ACHIEVEMENT_DEFINITIONS.map((def) => def.id));

export function normalizePreferences(raw = {}) {
  return {
    language: raw?.language === 'fr' ? 'fr' : 'en',
    weekStartsOn: raw?.weekStartsOn === 0 ? 0 : 1,
    notificationsEnabled: raw?.notificationsEnabled !== false,
    defaultCalendarView: raw?.defaultCalendarView === 'heatmap' ? 'heatmap' : 'month',
  };
}

export function buildExportPayload(state) {
  return {
    app: 'Habitudes+',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    theme: state.theme === 'light' ? 'light' : 'dark',
    preferences: normalizePreferences(state.preferences),
    categories: state.categories,
    habits: state.habits,
    xpRewards: state.xpRewards,
    totalXp: state.totalXp,
    unlockedAchievements: state.unlockedAchievements,
  };
}

export function downloadBackupJson(state) {
  const payload = buildExportPayload(state);
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `habitudes-plus-backup-${getTodayKey()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function validateAndNormalizeBackup(rawInput) {
  let parsed = rawInput;
  if (typeof rawInput === 'string') {
    try {
      parsed = JSON.parse(rawInput);
    } catch {
      return { ok: false, error: 'File is not valid JSON.' };
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Backup format must be a JSON object.' };
  }

  if (!Array.isArray(parsed.habits) || !Array.isArray(parsed.categories)) {
    return {
      ok: false,
      error: 'Backup is missing required habits or categories lists.',
    };
  }

  const todayKey = getTodayKey();
  const seenCategoryNames = new Set();
  const seenCategoryIds = new Set();
  const categories = [];

  parsed.categories.forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      return;
    }
    const name = typeof item.name === 'string' ? item.name.trim() : '';
    if (!name || seenCategoryNames.has(name.toLowerCase())) {
      return;
    }
    const rawId = typeof item.id === 'string' && item.id.trim()
      ? item.id.trim()
      : `cat-import-${index}`;
    const id = seenCategoryIds.has(rawId) ? `${rawId}-${index}` : rawId;
    seenCategoryNames.add(name.toLowerCase());
    seenCategoryIds.add(id);
    categories.push({
      id,
      name,
      color:
        typeof item.color === 'string' && item.color.trim()
          ? item.color.trim()
          : HABIT_COLORS[index % HABIT_COLORS.length].value,
      icon:
        typeof item.icon === 'string' && item.icon.trim()
          ? item.icon.trim()
          : 'folder',
    });
  });

  if (categories.length === 0 && parsed.categories.length > 0) {
    return { ok: false, error: 'Backup contains no valid categories.' };
  }

  const seenHabitIds = new Set();
  const habits = [];

  parsed.habits.forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      return;
    }
    const title = typeof item.title === 'string' ? item.title.trim() : '';
    if (!title) {
      return;
    }
    const rawId = typeof item.id === 'string' && item.id.trim()
      ? item.id.trim()
      : `habit-import-${index}`;
    const id = seenHabitIds.has(rawId) ? `${rawId}-${index}` : rawId;
    seenHabitIds.add(id);

    const goalUnit = VALID_UNIT_VALUES.has(item.goalUnit)
      ? item.goalUnit
      : 'minutes';
    const parsedGoal = Number(item.goalValue);
    const goalValue =
      Number.isFinite(parsedGoal) && parsedGoal > 0 ? parsedGoal : 1;
    const frequency = item.frequency === 'weekdays' ? 'weekdays' : 'daily';
    const selectedDays =
      frequency === 'weekdays' && Array.isArray(item.selectedDays)
        ? [...new Set(item.selectedDays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b)
        : [];
    const finalFrequency =
      frequency === 'weekdays' && selectedDays.length === 0 ? 'daily' : frequency;
    const completedDates = getUniqueValidDateKeys(
      Array.isArray(item.completedDates) ? item.completedDates : [],
      todayKey
    );
    const createdAt =
      isValidDateKey(item.createdAt) && item.createdAt <= todayKey
        ? item.createdAt
        : completedDates[0] || todayKey;
    const xp = calculateHabitXp(goalValue, goalUnit);
    const categoryName =
      typeof item.category === 'string' && item.category.trim()
        ? item.category.trim()
        : UNCATEGORIZED_LABEL;

    habits.push({
      id,
      title,
      description:
        typeof item.description === 'string' ? item.description.trim() : '',
      category: categoryName,
      goalValue,
      goalUnit,
      goal:
        typeof item.goal === 'string' && item.goal.trim()
          ? item.goal.trim()
          : `${goalValue} ${goalUnit}`,
      frequency: finalFrequency,
      selectedDays,
      color: typeof item.color === 'string' ? item.color : '',
      icon: typeof item.icon === 'string' ? item.icon : 'none',
      xp,
      createdAt,
      completedDates,
    });
  });

  const rawRewards =
    parsed.xpRewards && typeof parsed.xpRewards === 'object' && !Array.isArray(parsed.xpRewards)
      ? parsed.xpRewards
      : {};
  const xpRewards = reconcileXpRewards(habits, rawRewards);
  const totalXp = sumXpRewards(xpRewards);

  const seenBadges = new Set();
  const unlockedAchievements = Array.isArray(parsed.unlockedAchievements)
    ? parsed.unlockedAchievements
        .filter((entry) => {
          if (!entry || typeof entry !== 'object') {
            return false;
          }
          if (!VALID_BADGE_IDS.has(entry.id) || seenBadges.has(entry.id)) {
            return false;
          }
          seenBadges.add(entry.id);
          return true;
        })
        .map((entry) => ({
          id: entry.id,
          unlockedAt: isValidDateKey(entry.unlockedAt)
            ? entry.unlockedAt
            : todayKey,
        }))
    : [];

  return {
    ok: true,
    data: {
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      preferences: normalizePreferences(parsed.preferences),
      categories: categories.length > 0 ? categories : HABIT_CATEGORIES,
      habits,
      xpRewards,
      totalXp,
      unlockedAchievements,
    },
  };
}
