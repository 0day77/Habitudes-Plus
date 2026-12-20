import { useMemo, useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Plus, RotateCcw, FolderPlus, SlidersHorizontal } from 'lucide-react';
import { useHabitStore } from '../../store/useHabitStore.js';
import {
  getTodayKey,
  formatReadableDate,
} from '../../utils/dateUtils.js';
import {
  getOverallStreaks,
  getWeeklyChartData,
  getDayCompletionSummary,
} from '../../utils/habitMetrics.js';
import { getTodayXpFromRewards } from '../../utils/gamificationUtils.js';
import { translate } from '../../utils/i18n.js';
import { UNCATEGORIZED_LABEL } from '../../data/habitOptions.js';
import { CategoryFilterBar } from './CategoryFilterBar.jsx';
import { HabitCard } from './HabitCard.jsx';
import { DailySummaryPanel } from './DailySummaryPanel.jsx';
import { WeeklyMiniChart } from './WeeklyMiniChart.jsx';
import { HabitSnapshotCard } from './HabitSnapshotCard.jsx';
import { EmptyHabitsState } from './EmptyHabitsState.jsx';
import { HabitFormModal } from '../habits/HabitFormModal.jsx';
import { DeleteHabitDialog } from '../habits/DeleteHabitDialog.jsx';
import { CategoryFormModal } from '../categories/CategoryFormModal.jsx';
import { DeleteCategoryDialog } from '../categories/DeleteCategoryDialog.jsx';
import { CategoriesManagerModal } from '../categories/CategoriesManagerModal.jsx';

export function DashboardView() {
  const habits = useHabitStore((state) => state.habits);
  const categories = useHabitStore((state) => state.categories);
  const selectedCategory = useHabitStore((state) => state.selectedCategory);
  const setSelectedCategory = useHabitStore((state) => state.setSelectedCategory);
  const selectedHabitId = useHabitStore((state) => state.selectedHabitId);
  const setSelectedHabitId = useHabitStore((state) => state.setSelectedHabitId);
  const toggleHabitForDate = useHabitStore((state) => state.toggleHabitForDate);
  const addHabit = useHabitStore((state) => state.addHabit);
  const updateHabit = useHabitStore((state) => state.updateHabit);
  const deleteHabit = useHabitStore((state) => state.deleteHabit);
  const addCategory = useHabitStore((state) => state.addCategory);
  const updateCategory = useHabitStore((state) => state.updateCategory);
  const deleteCategory = useHabitStore((state) => state.deleteCategory);
  const xpRewards = useHabitStore((state) => state.xpRewards);
  const language = useHabitStore(
    (state) => state.preferences?.language || 'en'
  );
  const t = (key) => translate(language, key);

  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [habitToDelete, setHabitToDelete] = useState(null);

  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  const todayKey = getTodayKey();
  const readableDate = formatReadableDate();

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
        (habit) =>
          !habit.category || habit.category === UNCATEGORIZED_LABEL
      ).length,
    [habits]
  );

  useEffect(() => {
    if (selectedCategory === 'Today' || selectedCategory === 'All') {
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
  }, [categoryByName, selectedCategory, setSelectedCategory, uncategorizedCount]);

  const todaySummary = useMemo(
    () => getDayCompletionSummary(habits, todayKey, 'all'),
    [habits, todayKey]
  );

  const scheduledToday = todaySummary.scheduledHabits;
  const completedTodayCount = todaySummary.completedCount;
  const completionRate = todaySummary.rate;

  const streaks = useMemo(() => getOverallStreaks(habits), [habits]);
  const weeklyData = useMemo(() => getWeeklyChartData(habits), [habits]);
  const todayXp = useMemo(
    () => getTodayXpFromRewards(xpRewards, todayKey),
    [xpRewards, todayKey]
  );

  const filterItems = useMemo(() => {
    const base = [
      { value: 'Today', label: 'Today', count: scheduledToday.length },
      { value: 'All', label: 'All', count: habits.length },
    ];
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
  }, [categories, scheduledToday.length, habits, uncategorizedCount]);

  const filteredHabits = useMemo(() => {
    if (selectedCategory === 'Today') {
      return scheduledToday;
    }
    if (selectedCategory === 'All') {
      return habits;
    }
    if (selectedCategory === UNCATEGORIZED_LABEL) {
      return habits.filter(
        (habit) => !habit.category || habit.category === UNCATEGORIZED_LABEL
      );
    }
    return habits.filter((habit) => habit.category === selectedCategory);
  }, [scheduledToday, habits, selectedCategory]);

  const selectedHabit = useMemo(() => {
    return (
      habits.find((habit) => habit.id === selectedHabitId) ||
      filteredHabits[0] ||
      habits[0] ||
      null
    );
  }, [filteredHabits, habits, selectedHabitId]);

  const affectedCategoryCount = useMemo(() => {
    if (!categoryToDelete) {
      return 0;
    }
    return habits.filter((habit) => habit.category === categoryToDelete.name).length;
  }, [categoryToDelete, habits]);

  const alternativeCategories = useMemo(() => {
    if (!categoryToDelete) {
      return categories;
    }
    return categories.filter((item) => item.id !== categoryToDelete.id);
  }, [categories, categoryToDelete]);

  const openCreateModal = useCallback(() => {
    setEditingHabit(null);
    setFormOpen(true);
  }, []);

  const openEditModal = useCallback((habit) => {
    setEditingHabit(habit);
    setFormOpen(true);
  }, []);

  const handleFormSubmit = (payload) => {
    if (editingHabit) {
      updateHabit(editingHabit.id, payload);
      setSelectedHabitId(editingHabit.id);
    } else {
      addHabit(payload);
    }
  };

  const handleConfirmDelete = () => {
    if (habitToDelete) {
      deleteHabit(habitToDelete.id);
      setHabitToDelete(null);
    }
  };

  const openAddCategory = () => {
    setEditingCategory(null);
    setCategoryFormOpen(true);
  };

  const openEditCategory = (category) => {
    setEditingCategory(category);
    setCategoryFormOpen(true);
  };

  const handleCategorySubmit = (payload) => {
    if (editingCategory) {
      return updateCategory(editingCategory.id, payload);
    }
    return addCategory(payload);
  };

  const handleConfirmDeleteCategory = (categoryId, targetCategoryName) => {
    deleteCategory(categoryId, targetCategoryName);
    setCategoryToDelete(null);
  };

  const handleToggle = useCallback(
    (habitId) => {
      toggleHabitForDate(habitId, todayKey);
      setSelectedHabitId(habitId);
    },
    [toggleHabitForDate, todayKey, setSelectedHabitId]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-4xl sm:text-[42px] font-bold leading-none tracking-tight text-[var(--text-primary)]">
            {t('dashboard')}
          </h1>
          <p className="mt-2.5 text-sm font-medium text-[var(--text-secondary)] tabular-nums">
            <span>{readableDate}</span>
            <span aria-hidden="true" className="mx-2 text-[var(--text-muted)]">
              ·
            </span>
            <span>
              {completedTodayCount} {t('of')} {scheduledToday.length} {t('completedToday')}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={openAddCategory}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors whitespace-nowrap shrink-0"
          >
            <FolderPlus className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={2.2} />
            <span>{t('addCategory')}</span>
          </button>

          <button
            type="button"
            onClick={() => setCategoryManagerOpen(true)}
            aria-label={t('manageCategories')}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors shrink-0"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={2.2} />
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-5 text-sm font-semibold text-[var(--accent-primary-ink)] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" strokeWidth={2.6} />
            <span>{t('newHabit')}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.9fr)] xl:items-start">
        <section aria-label="Today's habits" className="min-w-0 space-y-4">
          {habits.length > 0 ? (
            <>
              <CategoryFilterBar
                filters={filterItems}
                selected={selectedCategory}
                onSelect={setSelectedCategory}
              />

              <div className="flex flex-col gap-3">
                <AnimatePresence mode="popLayout">
                  {filteredHabits.map((habit) => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      categoryObj={categoryByName.get(habit.category) || null}
                      isCompleted={habit.completedDates.includes(todayKey)}
                      isSelected={selectedHabit?.id === habit.id}
                      onToggle={handleToggle}
                      onInspect={setSelectedHabitId}
                      onEdit={openEditModal}
                      onDelete={setHabitToDelete}
                    />
                  ))}
                </AnimatePresence>

                {filteredHabits.length === 0 ? (
                  <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
                    <p className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {selectedCategory === 'Today'
                        ? 'No habits scheduled today'
                        : `No habits in ${selectedCategory}`}
                    </p>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      {selectedCategory === 'Today'
                        ? 'Check your full list or create a new daily habit.'
                        : 'Switch back to view all of your habits.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('All')}
                      className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--accent-primary-ink)] transition-opacity hover:opacity-90"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Show all habits</span>
                    </button>
                  </div>
                ) : null}
              </div>
            </>
          ) : (
            <EmptyHabitsState onCreate={openCreateModal} language={language} />
          )}
        </section>

        <aside aria-label="Daily progress summary" className="flex flex-col gap-5 min-w-0">
          <DailySummaryPanel
            completedCount={completedTodayCount}
            totalCount={scheduledToday.length}
            completionRate={completionRate}
            currentStreak={streaks.current}
            bestStreak={streaks.best}
            todayXp={todayXp}
            language={language}
          />
          <WeeklyMiniChart data={weeklyData} language={language} />
          {selectedHabit ? (
            <HabitSnapshotCard
              habit={selectedHabit}
              categoryObj={categoryByName.get(selectedHabit.category) || null}
              onEdit={openEditModal}
              onDelete={setHabitToDelete}
            />
          ) : null}
        </aside>
      </div>

      <HabitFormModal
        isOpen={formOpen}
        initialHabit={editingHabit}
        onClose={() => {
          setFormOpen(false);
          setEditingHabit(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <DeleteHabitDialog
        isOpen={Boolean(habitToDelete)}
        title="Delete habit?"
        description={
          habitToDelete
            ? `This will permanently remove "${habitToDelete.title}" and its completion history.`
            : ''
        }
        onCancel={() => setHabitToDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <CategoriesManagerModal
        isOpen={categoryManagerOpen}
        suspendEscape={categoryFormOpen || Boolean(categoryToDelete)}
        categories={categories}
        habits={habits}
        onClose={() => setCategoryManagerOpen(false)}
        onAdd={openAddCategory}
        onEdit={openEditCategory}
        onDelete={setCategoryToDelete}
      />

      <CategoryFormModal
        isOpen={categoryFormOpen}
        initialCategory={editingCategory}
        onClose={() => {
          setCategoryFormOpen(false);
          setEditingCategory(null);
        }}
        onSubmit={handleCategorySubmit}
      />

      <DeleteCategoryDialog
        category={categoryToDelete}
        affectedCount={affectedCategoryCount}
        alternativeCategories={alternativeCategories}
        onCancel={() => setCategoryToDelete(null)}
        onConfirm={handleConfirmDeleteCategory}
      />
    </div>
  );
}
