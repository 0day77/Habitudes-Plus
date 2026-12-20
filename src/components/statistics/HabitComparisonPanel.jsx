import { Trophy, Flame } from 'lucide-react';
import { ProgressRing } from '../common/ProgressRing.jsx';
import { CategoryFilterBar } from '../dashboard/CategoryFilterBar.jsx';
import { HabitIcon } from '../habits/HabitIcon.jsx';
import { translate } from '../../utils/i18n.js';

export function HabitComparisonPanel({
  filterItems,
  selectedCategory,
  onSelectCategory,
  comparisonData,
  categoryByName,
  language = 'en',
}) {
  const t = (key) => translate(language, key);
  const { items, groupRate } = comparisonData;
  const topRate = items.length > 0 ? items[0].rate : 0;

  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {t('habitComparison')}
          </h2>
          <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">
            Ranked by completion rate across each habit's active schedule.
          </p>
        </div>
      </div>

      <div className="mt-4">
        <CategoryFilterBar
          filters={filterItems}
          selected={selectedCategory}
          onSelect={onSelectCategory}
        />
      </div>

      {items.length === 0 ? (
        <div className="mt-5 rounded-2xl bg-[var(--bg-surface-muted)] px-4 py-10 text-center text-sm text-[var(--text-secondary)]">
          No habits found in {selectedCategory}.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start">
          <div className="flex flex-col items-center justify-center rounded-2xl bg-[var(--bg-surface-muted)] px-4 py-6 text-center">
            <ProgressRing
              percentage={groupRate}
              size={140}
              strokeWidth={15}
              label={selectedCategory}
              valueClassName="text-3xl"
            />
            <div className="mt-3 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
              {items.length} {items.length === 1 ? 'habit' : 'habits'} compared
            </div>
          </div>

          <div className="flex flex-col gap-3 min-w-0">
            {items.map((item, index) => {
              const categoryObj = categoryByName.get(item.category);
              const accent = item.color || categoryObj?.color || 'var(--accent-primary)';
              const iconId =
                item.icon && item.icon !== 'none'
                  ? item.icon
                  : categoryObj?.icon || 'none';
              const isMostConsistent = topRate > 0 && item.rate === topRate;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl px-4 py-3.5 transition-colors ${
                    isMostConsistent
                      ? 'bg-[var(--bg-card-done)]'
                      : 'bg-[var(--bg-surface-muted)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-5 text-center font-display text-sm font-bold text-[var(--text-muted)] tabular-nums shrink-0">
                        {index + 1}
                      </span>
                      {iconId && iconId !== 'none' ? (
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#101812]"
                          style={{ backgroundColor: accent }}
                        >
                          <HabitIcon
                            iconId={iconId}
                            className="h-4 w-4"
                            strokeWidth={2.3}
                          />
                        </span>
                      ) : null}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <span className="font-display text-base font-bold text-[var(--text-primary)] truncate">
                            {item.title}
                          </span>
                          {isMostConsistent ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-primary)] whitespace-nowrap shrink-0">
                              <Trophy className="h-3.5 w-3.5" strokeWidth={2.3} />
                              <span>{t('mostConsistent')}</span>
                            </span>
                          ) : null}
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--text-secondary)] tabular-nums">
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {item.completedOnScheduled}/{item.scheduledCount} days
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Flame className="h-3 w-3 text-[var(--accent-streak)]" />
                            {item.currentStreak}d
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="font-display text-xl font-bold tabular-nums text-[var(--text-primary)] shrink-0">
                      {item.rate}%
                    </div>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-surface)]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${item.rate}%`,
                        backgroundColor: accent,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
