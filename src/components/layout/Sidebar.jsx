import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid,
  CalendarDays,
  BarChart3,
  Settings,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import { useHabitStore } from '../../store/useHabitStore.js';
import {
  getLevelProgress,
  ACHIEVEMENT_DEFINITIONS,
} from '../../utils/gamificationUtils.js';
import { translate } from '../../utils/i18n.js';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'calendar', label: 'Calendar', icon: CalendarDays },
  { id: 'statistics', label: 'Statistics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

function SidebarContent({ onClose }) {
  const activePage = useHabitStore((state) => state.activePage);
  const setActivePage = useHabitStore((state) => state.setActivePage);
  const theme = useHabitStore((state) => state.theme);
  const toggleTheme = useHabitStore((state) => state.toggleTheme);
  const totalXp = useHabitStore((state) => state.totalXp);
  const unlockedAchievements = useHabitStore(
    (state) => state.unlockedAchievements
  );
  const language = useHabitStore(
    (state) => state.preferences?.language || 'en'
  );

  const t = (key) => translate(language, key);
  const levelStats = getLevelProgress(totalXp);

  return (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between px-2 pb-8">
          <button
            type="button"
            onClick={() => setActivePage('dashboard')}
            className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            Habitudes<span className="text-[var(--accent-primary)]">+</span>
          </button>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] transition-colors lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>

        <nav className="flex flex-col gap-1.5" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                className={`group flex h-12 w-full items-center gap-3 rounded-2xl px-3.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[var(--accent-primary-soft)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl transition-colors shrink-0 ${
                    isActive
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                      : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </span>
                <span>{t(item.id)}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-3 pt-6">
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display text-base font-bold text-[var(--text-primary)] tabular-nums">
              {t('level')} {levelStats.level}
            </span>
            <span className="text-xs font-medium text-[var(--text-secondary)] tabular-nums">
              {levelStats.xpIntoLevel}/{levelStats.xpForNext} XP
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
            <motion.div
              className="h-full rounded-full bg-[var(--accent-primary)]"
              initial={false}
              animate={{ width: `${levelStats.progressPct}%` }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] tabular-nums">
            <span className="truncate">{levelStats.xpRemaining} {t('xpToNext')}</span>
            <button
              type="button"
              onClick={() => setActivePage('statistics')}
              className="font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0"
            >
              {unlockedAchievements.length}/{ACHIEVEMENT_DEFINITIONS.length} {t('badges')}
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-11 w-full items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors whitespace-nowrap shrink-0"
        >
          <span>{theme === 'dark' ? t('darkTheme') : t('lightTheme')}</span>
          {theme === 'dark' ? (
            <Moon className="h-4 w-4 text-[var(--accent-streak)]" />
          ) : (
            <Sun className="h-4 w-4 text-[var(--accent-streak)]" />
          )}
        </button>
      </div>
    </div>
  );
}

export function Sidebar() {
  const sidebarOpen = useHabitStore((state) => state.sidebarOpen);
  const setSidebarOpen = useHabitStore((state) => state.setSidebarOpen);

  return (
    <>
      <aside className="hidden lg:block lg:w-[244px] lg:shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-rail)] sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {sidebarOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative h-full w-[264px] max-w-[82vw] border-r border-[var(--border-subtle)] bg-[var(--bg-rail)]"
            >
              <SidebarContent onClose={() => setSidebarOpen(false)} />
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
