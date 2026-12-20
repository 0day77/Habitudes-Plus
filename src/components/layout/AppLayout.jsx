import { Menu, Sun, Moon } from 'lucide-react';
import { Sidebar, NAV_ITEMS } from './Sidebar.jsx';
import { NotificationStack } from '../gamification/NotificationStack.jsx';
import { useHabitStore } from '../../store/useHabitStore.js';
import { translate } from '../../utils/i18n.js';

export function AppLayout({ children }) {
  const activePage = useHabitStore((state) => state.activePage);
  const setActivePage = useHabitStore((state) => state.setActivePage);
  const setSidebarOpen = useHabitStore((state) => state.setSidebarOpen);
  const theme = useHabitStore((state) => state.theme);
  const toggleTheme = useHabitStore((state) => state.toggleTheme);
  const language = useHabitStore(
    (state) => state.preferences?.language || 'en'
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] lg:flex">
      <Sidebar />

      <div className="flex min-h-screen flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 px-4 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setActivePage('dashboard')}
              className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
            >
              Habitudes<span className="text-[var(--accent-primary)]">+</span>
            </button>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0"
          >
            {theme === 'dark' ? (
              <Moon className="h-[18px] w-[18px] text-[var(--accent-streak)]" />
            ) : (
              <Sun className="h-[18px] w-[18px] text-[var(--accent-streak)]" />
            )}
          </button>
        </header>

        <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 pt-6 pb-20 sm:px-6 lg:px-10 lg:py-9 min-w-0">
          {children}
        </main>

        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-0 right-0 z-30 grid h-14 grid-cols-4 border-t border-[var(--border-subtle)] bg-[var(--bg-rail)]/95 backdrop-blur-md lg:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActivePage(item.id)}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-colors px-1 min-w-0 ${
                  isActive
                    ? 'text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="h-[19px] w-[19px] shrink-0" strokeWidth={isActive ? 2.4 : 2} />
                <span className="max-w-full truncate text-[10px] font-semibold tracking-tight">
                  {translate(language, item.id)}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <NotificationStack />
    </div>
  );
}
