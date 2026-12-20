import { ProgressRing } from '../common/ProgressRing.jsx';
import { StatTile } from '../common/StatTile.jsx';
import { translate } from '../../utils/i18n.js';

export function StatisticsOverview({ stats, language = 'en' }) {
  const t = (key) => translate(language, key);
  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:text-left text-center shrink-0">
          <ProgressRing
            percentage={stats.overallRate}
            size={148}
            strokeWidth={15}
            label={language === 'fr' ? 'Régularité' : 'Consistency'}
            valueClassName="text-3xl"
          />
          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">
              {t('overallConsistency')}
            </div>
            <div className="mt-1 font-display text-2xl font-bold leading-tight text-[var(--text-primary)] tabular-nums">
              {stats.totalCheckIns} {t('checkIns')}
            </div>
            <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-[240px]">
              {language === 'fr'
                ? 'Calculé selon le calendrier actif et l’historique de chaque habitude.'
                : "Calculated from each habit's active schedule and completion history."}
            </p>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 lg:max-w-[560px]">
          <StatTile label={language === 'fr' ? 'Habitudes' : 'Total habits'} value={stats.totalHabits} />
          <StatTile label={t('completed')} value={stats.totalCheckIns} tone="accent" />
          <StatTile label={t('current')} value={`${stats.currentStreak}d`} tone="streak" />
          <StatTile label={t('best')} value={`${stats.bestStreak}d`} />
        </div>
      </div>
    </div>
  );
}
