import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sun,
  Moon,
  Download,
  Upload,
  RotateCcw,
  Loader2,
  Globe,
  Calendar,
  Bell,
  LayoutGrid,
} from 'lucide-react';
import { useHabitStore } from '../../store/useHabitStore.js';
import { translate } from '../../utils/i18n.js';
import {
  downloadBackupJson,
  validateAndNormalizeBackup,
} from '../../utils/backupUtils.js';
import { CategoryListPanel } from '../categories/CategoryListPanel.jsx';
import { CategoryFormModal } from '../categories/CategoryFormModal.jsx';
import { DeleteCategoryDialog } from '../categories/DeleteCategoryDialog.jsx';
import { DeleteHabitDialog } from '../habits/DeleteHabitDialog.jsx';

function SegmentedControl({ options, value, onChange, ariaLabel }) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex w-full sm:w-auto items-center rounded-2xl bg-[var(--bg-surface-muted)] p-1 gap-1 shrink-0"
    >
      {options.map((option) => {
        const isActive = value === option.value;
        const Icon = option.icon;
        return (
          <button
            key={String(option.value)}
            type="button"
            onClick={() => onChange(option.value)}
            className={`inline-flex flex-1 sm:flex-initial h-9 items-center justify-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isActive
                ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {Icon ? <Icon className="h-3.5 w-3.5" strokeWidth={2.3} /> : null}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function SettingRow({ icon: Icon, title, description, control }) {
  return (
    <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--border-subtle)] last:border-b-0">
      <div className="flex items-start gap-3 min-w-0">
        {Icon ? (
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]">
            <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
          </span>
        ) : null}
        <div className="min-w-0">
          <div className="text-sm font-semibold text-[var(--text-primary)]">
            {title}
          </div>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {description}
          </p>
        </div>
      </div>
      <div className="w-full sm:w-auto sm:shrink-0">{control}</div>
    </div>
  );
}

export function SettingsView() {
  const habits = useHabitStore((state) => state.habits);
  const categories = useHabitStore((state) => state.categories);
  const theme = useHabitStore((state) => state.theme);
  const setTheme = useHabitStore((state) => state.setTheme);
  const preferences = useHabitStore((state) => state.preferences);
  const updatePreferences = useHabitStore((state) => state.updatePreferences);
  const addCategory = useHabitStore((state) => state.addCategory);
  const updateCategory = useHabitStore((state) => state.updateCategory);
  const deleteCategory = useHabitStore((state) => state.deleteCategory);
  const importBackupData = useHabitStore((state) => state.importBackupData);
  const resetApplicationData = useHabitStore((state) => state.resetApplicationData);
  const pushNotification = useHabitStore((state) => state.pushNotification);

  const fileInputRef = useRef(null);
  const [importing, setImporting] = useState(false);
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  const language = preferences?.language || 'en';
  const t = (key) => translate(language, key);

  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (category) => {
    setEditingCategory(category);
    setCategoryModalOpen(true);
  };

  const handleSaveCategory = (payload) => {
    const result = editingCategory
      ? updateCategory(editingCategory.id, payload)
      : addCategory(payload);
    if (result.ok) {
      pushNotification(
        'success',
        editingCategory
          ? language === 'fr'
            ? 'Catégorie mise à jour'
            : 'Category updated'
          : language === 'fr'
          ? 'Catégorie créée'
          : 'Category created',
        payload.name
      );
    }
    return result;
  };

  const handleConfirmDeleteCategory = (categoryId, replacementName) => {
    const removedName = categoryToDelete?.name || '';
    deleteCategory(categoryId, replacementName);
    setCategoryToDelete(null);
    pushNotification(
      'success',
      language === 'fr' ? 'Catégorie supprimée' : 'Category deleted',
      removedName
    );
  };

  const handleExport = () => {
    try {
      downloadBackupJson(useHabitStore.getState());
      pushNotification(
        'success',
        language === 'fr' ? 'Sauvegarde exportée' : 'Backup exported',
        language === 'fr'
          ? `${habits.length} habitudes enregistrées`
          : `${habits.length} habits saved`
      );
    } catch {
      pushNotification(
        'error',
        language === 'fr' ? 'Échec de l’export' : 'Export failed',
        language === 'fr'
          ? 'Impossible de générer le fichier JSON.'
          : 'Unable to generate the JSON backup file.'
      );
    }
  };

  const handleTriggerImport = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setImporting(true);
    try {
      const rawText = await file.text();
      const result = validateAndNormalizeBackup(rawText);
      if (!result.ok) {
        pushNotification(
          'error',
          language === 'fr' ? 'Import invalide' : 'Invalid backup file',
          result.error
        );
        return;
      }
      importBackupData(result.data);
    } catch {
      pushNotification(
        'error',
        language === 'fr' ? 'Échec de l’import' : 'Import failed',
        language === 'fr'
          ? 'Impossible de lire ce fichier.'
          : 'Could not read the selected file.'
      );
    } finally {
      setImporting(false);
    }
  };

  const handleConfirmReset = () => {
    resetApplicationData();
    setResetDialogOpen(false);
    pushNotification(
      'success',
      'Application reset',
      'All habits, history, and preferences cleared.'
    );
  };

  const affectedHabitCount = categoryToDelete
    ? habits.filter((habit) => habit.category === categoryToDelete.name).length
    : 0;

  const alternativeCategories = categoryToDelete
    ? categories.filter((item) => item.id !== categoryToDelete.id)
    : categories;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col gap-6"
    >
      <header className="min-w-0">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          {t('settings')}
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {t('settingsSubtitle')}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <div className="xl:col-span-7 flex flex-col gap-6 min-w-0">
          <section className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="mb-2">
              <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
                {t('preferences')}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {t('preferencesSubtitle')}
              </p>
            </div>

            <div className="mt-2">
              <SettingRow
                icon={theme === 'dark' ? Moon : Sun}
                title={t('appearance')}
                description={t('appearanceHint')}
                control={
                  <SegmentedControl
                    ariaLabel={t('appearance')}
                    value={theme}
                    onChange={setTheme}
                    options={[
                      { value: 'dark', label: t('darkMode'), icon: Moon },
                      { value: 'light', label: t('lightMode'), icon: Sun },
                    ]}
                  />
                }
              />

              <SettingRow
                icon={Globe}
                title={t('language')}
                description={t('languageHint')}
                control={
                  <SegmentedControl
                    ariaLabel={t('language')}
                    value={language}
                    onChange={(nextLanguage) =>
                      updatePreferences({ language: nextLanguage })
                    }
                    options={[
                      { value: 'en', label: 'English' },
                      { value: 'fr', label: 'Français' },
                    ]}
                  />
                }
              />

              <SettingRow
                icon={Calendar}
                title={t('weekStart')}
                description={t('weekStartHint')}
                control={
                  <SegmentedControl
                    ariaLabel={t('weekStart')}
                    value={preferences.weekStartsOn}
                    onChange={(weekStartsOn) =>
                      updatePreferences({ weekStartsOn })
                    }
                    options={[
                      { value: 1, label: t('monday') },
                      { value: 0, label: t('sunday') },
                    ]}
                  />
                }
              />

              <SettingRow
                icon={Bell}
                title={t('notifications')}
                description={t('notificationsHint')}
                control={
                  <SegmentedControl
                    ariaLabel={t('notifications')}
                    value={preferences.notificationsEnabled}
                    onChange={(notificationsEnabled) =>
                      updatePreferences({ notificationsEnabled })
                    }
                    options={[
                      { value: true, label: t('on') },
                      { value: false, label: t('off') },
                    ]}
                  />
                }
              />

              <SettingRow
                icon={LayoutGrid}
                title={t('defaultCalendarView')}
                description={t('defaultCalendarViewHint')}
                control={
                  <SegmentedControl
                    ariaLabel={t('defaultCalendarView')}
                    value={preferences.defaultCalendarView}
                    onChange={(defaultCalendarView) =>
                      updatePreferences({ defaultCalendarView })
                    }
                    options={[
                      { value: 'month', label: t('monthlyView') },
                      { value: 'heatmap', label: t('heatmapView') },
                    ]}
                  />
                }
              />
            </div>
          </section>

          <section className="rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <div className="mb-2">
              <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
                {t('dataManagement')}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {t('dataManagementHint')}
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="sr-only"
              aria-hidden="true"
              tabIndex={-1}
            />

            <div className="mt-2">
              <SettingRow
                icon={Download}
                title={t('exportBackup')}
                description={t('exportBackupHint')}
                control={
                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[var(--bg-surface-muted)] px-4 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="h-4 w-4" strokeWidth={2.2} />
                    <span>{t('exportBackup')}</span>
                  </button>
                }
              />

              <SettingRow
                icon={Upload}
                title={t('importBackup')}
                description={t('importBackupHint')}
                control={
                  <button
                    type="button"
                    onClick={handleTriggerImport}
                    disabled={importing}
                    className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--accent-primary-ink)] hover:opacity-90 disabled:opacity-60 transition-opacity whitespace-nowrap shrink-0"
                  >
                    {importing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" strokeWidth={2.2} />
                    )}
                    <span>{importing ? t('importing') : t('importBackup')}</span>
                  </button>
                }
              />

              <SettingRow
                icon={RotateCcw}
                title={t('resetData')}
                description={t('resetDataHint')}
                control={
                  <button
                    type="button"
                    onClick={() => setResetDialogOpen(true)}
                    className="inline-flex h-10 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-rose-500/15 px-4 text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-500/25 transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-4 w-4" strokeWidth={2.2} />
                    <span>{t('resetData')}</span>
                  </button>
                }
              />
            </div>
          </section>
        </div>

        <section className="xl:col-span-5 rounded-[28px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 min-w-0">
          <CategoryListPanel
            categories={categories}
            habits={habits}
            onAdd={handleOpenAddCategory}
            onEdit={handleOpenEditCategory}
            onDelete={setCategoryToDelete}
            title={t('categories')}
            subtitle={t('categoriesSubtitle')}
            addLabel={t('addCategory')}
          />
        </section>
      </div>

      <CategoryFormModal
        isOpen={categoryModalOpen}
        initialCategory={editingCategory}
        onClose={() => {
          setCategoryModalOpen(false);
          setEditingCategory(null);
        }}
        onSubmit={handleSaveCategory}
      />

      <DeleteCategoryDialog
        category={categoryToDelete}
        affectedCount={affectedHabitCount}
        alternativeCategories={alternativeCategories}
        onCancel={() => setCategoryToDelete(null)}
        onConfirm={handleConfirmDeleteCategory}
      />

      <DeleteHabitDialog
        isOpen={resetDialogOpen}
        title={t('resetConfirmTitle')}
        description={t('resetConfirmBody')}
        confirmLabel={t('resetConfirmButton')}
        cancelLabel={t('cancel')}
        onCancel={() => setResetDialogOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </motion.div>
  );
}
