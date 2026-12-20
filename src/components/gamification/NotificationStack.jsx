import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Zap,
  Trophy,
  ArrowUpCircle,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { useHabitStore } from '../../store/useHabitStore.js';

function NotificationToast({ notification, onDismiss }) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onDismiss(notification.id);
    }, 3800);
    return () => window.clearTimeout(timer);
  }, [notification.id, onDismiss]);

  const iconConfig =
    notification.type === 'level'
      ? { Icon: ArrowUpCircle, color: 'text-[var(--accent-streak)] bg-[var(--accent-streak-soft)]' }
      : notification.type === 'achievement'
      ? { Icon: Trophy, color: 'text-[var(--accent-primary)] bg-[var(--accent-primary-soft)]' }
      : notification.type === 'success'
      ? { Icon: CheckCircle2, color: 'text-[var(--accent-primary)] bg-[var(--accent-primary-soft)]' }
      : notification.type === 'error'
      ? { Icon: AlertCircle, color: 'text-rose-600 dark:text-rose-400 bg-rose-500/15' }
      : notification.type === 'undo'
      ? { Icon: RotateCcw, color: 'text-[var(--text-secondary)] bg-[var(--bg-surface-muted)]' }
      : { Icon: Zap, color: 'text-[var(--accent-primary)] bg-[var(--accent-primary-soft)]' };

  const { Icon, color } = iconConfig;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.96 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      role="status"
      aria-live="polite"
      className="pointer-events-auto flex w-full max-w-[300px] items-center gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-rail)] px-3.5 py-3 shadow-xl"
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${color}`}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={2.3} />
      </span>

      <div className="min-w-0 flex-1">
        <div className="text-sm font-bold leading-snug text-[var(--text-primary)] tabular-nums truncate">
          {notification.title}
        </div>
        {notification.subtitle ? (
          <div className="text-xs text-[var(--text-secondary)] truncate">
            {notification.subtitle}
          </div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => onDismiss(notification.id)}
        aria-label="Dismiss notification"
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );
}

export function NotificationStack() {
  const notifications = useHabitStore((state) => state.notifications);
  const dismissNotification = useHabitStore((state) => state.dismissNotification);

  return (
    <div className="pointer-events-none fixed right-4 bottom-20 z-50 flex flex-col items-end gap-2 lg:bottom-6 lg:right-6">
      <AnimatePresence mode="popLayout">
        {notifications.map((notification) => (
          <NotificationToast
            key={notification.id}
            notification={notification}
            onDismiss={dismissNotification}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
