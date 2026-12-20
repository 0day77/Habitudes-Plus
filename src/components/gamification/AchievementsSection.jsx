import { useMemo } from 'react';
import {
  PlusCircle,
  CheckCircle2,
  Flame,
  Zap,
  Crown,
  Target,
  Layers,
  Lock,
} from 'lucide-react';
import { useHabitStore } from '../../store/useHabitStore.js';
import { getAchievementsStatus } from '../../utils/gamificationUtils.js';
import { formatShortStartDate } from '../../utils/dateUtils.js';
import { translate } from '../../utils/i18n.js';

const BADGE_ICONS = {
  'plus-circle': PlusCircle,
  'check-circle': CheckCircle2,
  flame: Flame,
  zap: Zap,
  crown: Crown,
  target: Target,
  layers: Layers,
};

function formatProgressLabel(item) {
  if (item.unit === '%') {
    return `${item.current}% / ${item.target}%`;
  }
  return `${item.current} / ${item.target} ${item.unit}`;
}

export function AchievementsSection({ language = 'en' }) {
  const t = (key) => translate(language, key);
  const habits = useHabitStore((state) => state.habits);
  const unlockedAchievements = useHabitStore(
    (state) => state.unlockedAchievements
  );

  const achievements = useMemo(
    () => getAchievementsStatus(habits, unlockedAchievements),
    [habits, unlockedAchievements]
  );

  const unlockedCount = achievements.filter((item) => item.unlocked).length;

  return (
    <section
      aria-label="Achievements"
      className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {t('achievements')}
          </h2>
          <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
            {language === 'fr'
              ? 'Les badges se débloquent automatiquement grâce à vos progrès.'
              : 'Badges unlock automatically from your real progress and streaks.'}
          </p>
        </div>
        <span className="text-xs font-semibold text-[var(--accent-primary)] tabular-nums">
          {unlockedCount} {t('of')} {achievements.length} {t('unlocked')}
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((item) => {
          const Icon = BADGE_ICONS[item.icon] || Flame;
          return (
            <div
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                item.unlocked
                  ? 'bg-[var(--bg-card-done)] border-[var(--border-done)]'
                  : 'bg-[var(--bg-surface-muted)] border-[var(--border-subtle)]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      item.unlocked
                        ? 'bg-[var(--accent-primary)] text-[var(--accent-primary-ink)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0">
                    <div className="font-display text-base font-bold leading-snug text-[var(--text-primary)]">
                      {item.title}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {item.description}
                    </p>
                  </div>
                </div>

                {!item.unlocked ? (
                  <Lock className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                ) : null}
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tabular-nums">
                  <span
                    className={
                      item.unlocked
                        ? 'text-[var(--accent-primary)]'
                        : 'text-[var(--text-secondary)]'
                    }
                  >
                    {item.unlocked
                      ? item.unlockedAt
                        ? `Unlocked · ${formatShortStartDate(item.unlockedAt)}`
                        : 'Unlocked'
                      : formatProgressLabel(item)}
                  </span>
                  <span className="text-[var(--text-muted)]">
                    {item.progressPct}%
                  </span>
                </div>

                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.unlocked
                        ? 'bg-[var(--accent-primary)]'
                        : 'bg-[var(--text-muted)]/60'
                    }`}
                    style={{ width: `${item.progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
