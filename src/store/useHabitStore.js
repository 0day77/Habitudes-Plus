import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
  HABIT_CATEGORIES,
  HABIT_COLORS,
  UNCATEGORIZED_LABEL,
  RESERVED_CATEGORY_NAMES,
  formatGoalText,
} from '../data/habitOptions.js';
import {
  getTodayKey,
  isValidDateKey,
  isFutureDateKey,
  getUniqueValidDateKeys,
} from '../utils/dateUtils.js';
import {
  calculateHabitXp,
  getLevelProgress,
  buildRewardKey,
  sumXpRewards,
  reconcileXpRewards,
  collectNewUnlocks,
} from '../utils/gamificationUtils.js';
import {
  DEFAULT_PREFERENCES,
  normalizePreferences,
} from '../utils/backupUtils.js';

function createDeduplicatedStorage() {
  const lastWritten = new Map();
  return {
    getItem: (name) => {
      try {
        return window.localStorage.getItem(name);
      } catch {
        return null;
      }
    },
    setItem: (name, value) => {
      if (lastWritten.get(name) === value) {
        return;
      }
      try {
        window.localStorage.setItem(name, value);
        lastWritten.set(name, value);
      } catch {
        return;
      }
    },
    removeItem: (name) => {
      lastWritten.delete(name);
      try {
        window.localStorage.removeItem(name);
      } catch {
        return;
      }
    },
  };
}

function createUniqueId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeSelectedDays(frequency, selectedDays) {
  if (frequency !== 'weekdays') {
    return [];
  }
  const validDays = Array.isArray(selectedDays)
    ? [...new Set(selectedDays.filter((day) => day >= 0 && day <= 6))]
    : [];
  return validDays.sort((a, b) => a - b);
}

function normalizeHabitPayload(input) {
  const name = (input.title || '').trim();
  const description = (input.description || '').trim();
  const category = (input.category || '').trim() || UNCATEGORIZED_LABEL;
  const parsedGoal = Number(input.goalValue);
  const goalValue = Number.isFinite(parsedGoal) && parsedGoal > 0 ? parsedGoal : 1;
  const goalUnit = input.goalUnit || 'minutes';
  const frequency = input.frequency === 'weekdays' ? 'weekdays' : 'daily';
  const selectedDays = normalizeSelectedDays(frequency, input.selectedDays);
  const finalFrequency =
    frequency === 'weekdays' && selectedDays.length === 0 ? 'daily' : frequency;

  return {
    title: name,
    description,
    category,
    goalValue,
    goalUnit,
    goal: formatGoalText(goalValue, goalUnit),
    frequency: finalFrequency,
    selectedDays: finalFrequency === 'weekdays' ? selectedDays : [],
    color: input.color || '',
    icon: input.icon || 'none',
    xp: calculateHabitXp(goalValue, goalUnit),
  };
}

function enrichCategory(category, index = 0) {
  const preset = HABIT_CATEGORIES.find(
    (item) =>
      item.id === category?.id ||
      item.name.toLowerCase() === (category?.name || '').toLowerCase()
  );
  const fallbackColor = HABIT_COLORS[index % HABIT_COLORS.length].value;
  return {
    id: category?.id || createUniqueId('cat'),
    name: (category?.name || '').trim(),
    color: category?.color || preset?.color || fallbackColor,
    icon: category?.icon || preset?.icon || 'folder',
  };
}

function validateCategoryName(rawName, categories, excludeId = null) {
  const trimmed = (rawName || '').trim();
  if (!trimmed) {
    return 'Enter a category name.';
  }
  const lowered = trimmed.toLowerCase();
  if (RESERVED_CATEGORY_NAMES.includes(lowered)) {
    return `"${trimmed}" is reserved. Choose another name.`;
  }
  const duplicate = categories.some(
    (category) =>
      category.id !== excludeId && category.name.toLowerCase() === lowered
  );
  if (duplicate) {
    return 'A category with this name already exists.';
  }
  return '';
}

function createNotification(type, title, subtitle = '') {
  return {
    id: createUniqueId('notif'),
    type,
    title,
    subtitle,
  };
}

function appendAchievementUpdates(nextHabits, currentUnlocked) {
  const newlyUnlocked = collectNewUnlocks(nextHabits, currentUnlocked);
  if (newlyUnlocked.length === 0) {
    return {
      unlockedAchievements: currentUnlocked,
      achievementNotifications: [],
    };
  }
  return {
    unlockedAchievements: [
      ...currentUnlocked,
      ...newlyUnlocked.map(({ id, unlockedAt }) => ({ id, unlockedAt })),
    ],
    achievementNotifications: newlyUnlocked.map((item) =>
      createNotification('achievement', 'Achievement unlocked', item.title)
    ),
  };
}

export const useHabitStore = create(
  persist(
    (set, get) => ({
      habits: [],
      categories: HABIT_CATEGORIES,
      xpRewards: {},
      totalXp: 0,
      unlockedAchievements: [],
      notifications: [],
      activePage: 'dashboard',
      selectedCategory: 'Today',
      selectedHabitId: null,
      theme: 'dark',
      preferences: DEFAULT_PREFERENCES,
      sidebarOpen: false,

      setActivePage: (page) => set({ activePage: page, sidebarOpen: false }),
      setSelectedCategory: (category) => set({ selectedCategory: category }),
      setSelectedHabitId: (id) => set({ selectedHabitId: id }),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      dismissNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((item) => item.id !== id),
        })),

      pushNotification: (type, title, subtitle = '') =>
        set((state) => ({
          notifications: [
            ...state.notifications,
            createNotification(type, title, subtitle),
          ].slice(-5),
        })),

      updatePreferences: (partial) =>
        set((state) => ({
          preferences: normalizePreferences({
            ...state.preferences,
            ...partial,
          }),
        })),

      setTheme: (nextTheme) =>
        set({
          theme: nextTheme === 'light' ? 'light' : 'dark',
        }),

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark',
        })),

      addHabit: (input) => {
        const normalized = normalizeHabitPayload(input);
        if (!normalized.title) {
          return null;
        }
        const newHabit = {
          id: createUniqueId('habit'),
          ...normalized,
          createdAt: getTodayKey(),
          completedDates: [],
        };
        set((state) => {
          const nextHabits = [newHabit, ...state.habits];
          const { unlockedAchievements, achievementNotifications } =
            appendAchievementUpdates(nextHabits, state.unlockedAchievements);
          const notify = state.preferences?.notificationsEnabled !== false;
          return {
            habits: nextHabits,
            selectedHabitId: newHabit.id,
            unlockedAchievements,
            notifications: notify
              ? [...state.notifications, ...achievementNotifications].slice(-5)
              : state.notifications,
          };
        });
        return newHabit;
      },

      updateHabit: (habitId, input) => {
        const normalized = normalizeHabitPayload(input);
        if (!normalized.title) {
          return;
        }
        const todayKey = getTodayKey();
        set((state) => ({
          habits: state.habits.map((habit) =>
            habit.id === habitId
              ? {
                  ...habit,
                  ...normalized,
                  completedDates: getUniqueValidDateKeys(
                    habit.completedDates,
                    todayKey
                  ),
                }
              : habit
          ),
        }));
      },

      deleteHabit: (habitId) =>
        set((state) => {
          const remaining = state.habits.filter((habit) => habit.id !== habitId);
          const nextSelectedId =
            state.selectedHabitId === habitId
              ? remaining[0]?.id || null
              : state.selectedHabitId;
          const prefix = `${habitId}:`;
          const nextRewards = {};
          Object.entries(state.xpRewards).forEach(([key, value]) => {
            if (!key.startsWith(prefix)) {
              nextRewards[key] = value;
            }
          });
          return {
            habits: remaining,
            selectedHabitId: nextSelectedId,
            xpRewards: nextRewards,
            totalXp: sumXpRewards(nextRewards),
          };
        }),

      toggleHabitForDate: (habitId, dateKey = getTodayKey()) => {
        if (!isValidDateKey(dateKey) || isFutureDateKey(dateKey)) {
          return;
        }

        set((state) => {
          const targetHabit = state.habits.find((habit) => habit.id === habitId);
          if (!targetHabit) {
            return state;
          }

          const dateSet = new Set(targetHabit.completedDates);
          const rewardKey = buildRewardKey(habitId, dateKey);
          const nextRewards = { ...state.xpRewards };
          const prevTotalXp = sumXpRewards(state.xpRewards);
          const prevLevel = getLevelProgress(prevTotalXp).level;
          const nextNotifications = [];

          if (dateSet.has(dateKey)) {
            dateSet.delete(dateKey);
            const removedXp = Number(nextRewards[rewardKey]) || 0;
            delete nextRewards[rewardKey];
            if (removedXp > 0) {
              nextNotifications.push(
                createNotification('undo', `-${removedXp} XP`, targetHabit.title)
              );
            }
          } else {
            dateSet.add(dateKey);
            if (!(rewardKey in nextRewards)) {
              const earnedXp =
                targetHabit.xp ||
                calculateHabitXp(targetHabit.goalValue, targetHabit.goalUnit);
              nextRewards[rewardKey] = earnedXp;
              nextNotifications.push(
                createNotification('xp', `+${earnedXp} XP`, targetHabit.title)
              );
            }
          }

          const nextTotalXp = sumXpRewards(nextRewards);
          const nextLevel = getLevelProgress(nextTotalXp).level;

          if (nextLevel > prevLevel) {
            nextNotifications.push(
              createNotification('level', `Level ${nextLevel} unlocked`, `${nextTotalXp} total XP`)
            );
          }

          const nextHabits = state.habits.map((habit) =>
            habit.id === habitId
              ? {
                  ...habit,
                  completedDates: [...dateSet].sort(),
                }
              : habit
          );

          const { unlockedAchievements, achievementNotifications } =
            appendAchievementUpdates(nextHabits, state.unlockedAchievements);

          const notify = state.preferences?.notificationsEnabled !== false;
          return {
            habits: nextHabits,
            xpRewards: nextRewards,
            totalXp: nextTotalXp,
            unlockedAchievements,
            notifications: notify
              ? [
                  ...state.notifications,
                  ...nextNotifications,
                  ...achievementNotifications,
                ].slice(-5)
              : state.notifications,
          };
        });
      },

      addCategory: (input) => {
        const categories = get().categories;
        const error = validateCategoryName(input?.name, categories);
        if (error) {
          return { ok: false, error };
        }
        const newCategory = {
          id: createUniqueId('cat'),
          name: input.name.trim(),
          color:
            input.color ||
            HABIT_COLORS[categories.length % HABIT_COLORS.length].value,
          icon: input.icon || 'folder',
        };
        set((state) => ({
          categories: [...state.categories, newCategory],
        }));
        return { ok: true, category: newCategory };
      },

      updateCategory: (categoryId, input) => {
        const state = get();
        const existing = state.categories.find(
          (category) => category.id === categoryId
        );
        if (!existing) {
          return { ok: false, error: 'Category not found.' };
        }
        const error = validateCategoryName(
          input?.name,
          state.categories,
          categoryId
        );
        if (error) {
          return { ok: false, error };
        }
        const nextName = input.name.trim();
        const updated = {
          ...existing,
          name: nextName,
          color: input.color || existing.color,
          icon: input.icon || existing.icon,
        };
        set((prev) => ({
          categories: prev.categories.map((category) =>
            category.id === categoryId ? updated : category
          ),
          habits:
            existing.name !== nextName
              ? prev.habits.map((habit) =>
                  habit.category === existing.name
                    ? { ...habit, category: nextName }
                    : habit
                )
              : prev.habits,
          selectedCategory:
            prev.selectedCategory === existing.name
              ? nextName
              : prev.selectedCategory,
        }));
        return { ok: true, category: updated };
      },

      deleteCategory: (categoryId, targetCategoryName = UNCATEGORIZED_LABEL) => {
        set((state) => {
          const target = state.categories.find(
            (category) => category.id === categoryId
          );
          if (!target) {
            return state;
          }
          const remainingCategories = state.categories.filter(
            (category) => category.id !== categoryId
          );
          const validReplacement =
            targetCategoryName &&
            remainingCategories.some(
              (category) => category.name === targetCategoryName
            )
              ? targetCategoryName
              : UNCATEGORIZED_LABEL;

          const nextHabits = state.habits.map((habit) =>
            habit.category === target.name
              ? { ...habit, category: validReplacement }
              : habit
          );

          const nextSelectedCategory =
            state.selectedCategory === target.name
              ? 'All'
              : state.selectedCategory;

          return {
            categories: remainingCategories,
            habits: nextHabits,
            selectedCategory: nextSelectedCategory,
          };
        });
      },

      importBackupData: (validatedData) =>
        set((state) => {
          const nextPreferences = normalizePreferences(validatedData.preferences);
          const message =
            nextPreferences.language === 'fr'
              ? 'Sauvegarde importée'
              : 'Backup imported';
          const subtitle =
            nextPreferences.language === 'fr'
              ? `${validatedData.habits.length} habitudes restaurées`
              : `${validatedData.habits.length} habits restored`;
          return {
            habits: validatedData.habits,
            categories: validatedData.categories,
            xpRewards: validatedData.xpRewards,
            totalXp: validatedData.totalXp,
            unlockedAchievements: validatedData.unlockedAchievements,
            theme: validatedData.theme === 'light' ? 'light' : 'dark',
            preferences: nextPreferences,
            selectedCategory: 'Today',
            selectedHabitId: validatedData.habits[0]?.id || null,
            notifications: [
              ...state.notifications,
              createNotification('success', message, subtitle),
            ].slice(-5),
          };
        }),

      resetApplicationData: () =>
        set({
          habits: [],
          categories: HABIT_CATEGORIES,
          xpRewards: {},
          totalXp: 0,
          unlockedAchievements: [],
          notifications: [],
          theme: 'dark',
          preferences: DEFAULT_PREFERENCES,
          selectedCategory: 'Today',
          selectedHabitId: null,
        }),
    }),
    {
      name: 'habitudes-plus-store',
      version: 5,
      storage: createJSONStorage(createDeduplicatedStorage),
      migrate: (persistedState, version) => {
        if (!persistedState || version < 2) {
          return {
            habits: [],
            categories: HABIT_CATEGORIES,
            xpRewards: {},
            totalXp: 0,
            unlockedAchievements: [],
            theme: persistedState?.theme === 'light' ? 'light' : 'dark',
            preferences: DEFAULT_PREFERENCES,
            selectedHabitId: null,
          };
        }
        const rawCategories =
          Array.isArray(persistedState.categories) &&
          persistedState.categories.length > 0
            ? persistedState.categories
            : HABIT_CATEGORIES;
        const categories = rawCategories.map((category, index) =>
          enrichCategory(category, index)
        );
        const habits = (Array.isArray(persistedState.habits)
          ? persistedState.habits
          : []
        ).map((habit) => ({
          ...habit,
          xp: habit.xp || calculateHabitXp(habit.goalValue, habit.goalUnit),
        }));
        const xpRewards = reconcileXpRewards(
          habits,
          persistedState.xpRewards || {}
        );
        const totalXp = sumXpRewards(xpRewards);
        const existingUnlocked = Array.isArray(
          persistedState.unlockedAchievements
        )
          ? persistedState.unlockedAchievements
          : [];
        const newlyUnlocked = collectNewUnlocks(habits, existingUnlocked);

        const selectedHabitId = habits.some(
          (habit) => habit.id === persistedState.selectedHabitId
        )
          ? persistedState.selectedHabitId
          : habits[0]?.id || null;

        return {
          ...persistedState,
          categories,
          habits,
          xpRewards,
          totalXp,
          selectedHabitId,
          preferences: normalizePreferences(persistedState.preferences),
          unlockedAchievements: [
            ...existingUnlocked,
            ...newlyUnlocked.map(({ id, unlockedAt }) => ({ id, unlockedAt })),
          ],
        };
      },
      partialize: (state) => ({
        habits: state.habits,
        categories: state.categories,
        xpRewards: state.xpRewards,
        totalXp: state.totalXp,
        unlockedAchievements: state.unlockedAchievements,
        theme: state.theme,
        preferences: state.preferences,
        selectedHabitId: state.selectedHabitId,
      }),
    }
  )
);
