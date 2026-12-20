import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { AppLayout } from './components/layout/AppLayout.jsx';
import { DashboardView } from './components/dashboard/DashboardView.jsx';
import { CalendarView } from './components/calendar/CalendarView.jsx';
import { StatisticsView } from './components/statistics/StatisticsView.jsx';
import { SettingsView } from './components/settings/SettingsView.jsx';
import { useHabitStore } from './store/useHabitStore.js';

export default function App() {
  const activePage = useHabitStore((state) => state.activePage);
  const theme = useHabitStore((state) => state.theme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <MotionConfig reducedMotion="user">
      <AppLayout>
        {activePage === 'dashboard' ? (
          <DashboardView />
        ) : activePage === 'calendar' ? (
          <CalendarView />
        ) : activePage === 'statistics' ? (
          <StatisticsView />
        ) : (
          <SettingsView />
        )}
      </AppLayout>
    </MotionConfig>
  );
}
