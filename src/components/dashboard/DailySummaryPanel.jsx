import { ProgressRing } from '../common/ProgressRing.jsx';
import { StatTile } from '../common/StatTile.jsx';
import { translate } from '../../utils/i18n.js';

export function DailySummaryPanel({
  completedCount,
  totalCount,
  completionRate,
  currentStreak,
  bestStreak,
  todayXp,
  language = 'en',
}) {
  const t = (key) => translate(language, key);
  const statusText =
    totalCount === 0
      ? language === 'fr'
        ? 'Créez votre première habitude pour suivre vos progrès.'
        : 'Create your first habit to start tracking daily progress.'
      : completedCount === totalCount
      ? language === 'fr'
        ? 'Toutes les habitudes prévues aujourd’hui sont validées.'
        : 'Every scheduled habit checked off for today.'
      : language === 'fr'
      ? `${totalCount - completedCount} restante(s) pour terminer la journée.`
      : `${totalCount - completedCount} left to close out today.`;

  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <div className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:justify-between sm:text-left gap-5">
        <ProgressRing
          percentage={completionRate}
          size={156}
          strokeWidth={16}
          label={t('today')}
          valueClassName="text-3xl"
        />
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium text-[var(--text-muted)]">
            {t('dailyCompletionRate')}
          </div>
          <div className="mt-1 font-display text-2xl font-bold leading-tight tabular-nums text-[var(--text-primary)]">
            {completedCount} {t('of')} {totalCount} {t('done')}
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            {statusText}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2.5">
        <StatTile
          label={t('current')}
          value={`${currentStreak}d`}
          hint={t('streak')}
          tone="streak"
        />
        <StatTile
          label={t('best')}
          value={`${bestStreak}d`}
          hint={t('record')}
        />
        <StatTile
          label={t('earned')}
          value={`+${todayXp}`}
          hint={t('xpToday')}
          tone="accent"
        />
      </div>
    </div>
  );
}
