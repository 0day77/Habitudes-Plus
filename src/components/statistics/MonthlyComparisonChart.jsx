import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';

import { getMonthlyAverageRate } from '../../utils/statisticsUtils.js';
import { translate } from '../../utils/i18n.js';

function MonthTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) {
    return null;
  }
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-rail)] px-3 py-2 shadow-lg">
      <div className="text-xs font-semibold text-[var(--text-primary)]">
        {item.fullMonth}
      </div>
      <div className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
        {item.scheduled > 0
          ? `${item.completedOnScheduled}/${item.scheduled} scheduled · ${item.rate}%`
          : 'No scheduled habits'}
      </div>
    </div>
  );
}

export function MonthlyComparisonChart({ data, language = 'en' }) {
  const t = (key) => translate(language, key);
  const totalCheckIns = data.reduce((sum, item) => sum + item.checkIns, 0);
  const avgMonthlyRate = getMonthlyAverageRate(data);

  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 min-w-0 overflow-hidden">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
          {t('monthlyProgress')}
        </h2>
        <p className="mt-1 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
          <span>{language === 'fr' ? '6 derniers mois' : 'Last 6 months'}</span>
          <span aria-hidden="true" className="mx-1.5 text-[var(--text-muted)]">
            ·
          </span>
          <span>{totalCheckIns} {t('checkIns')}</span>
          <span aria-hidden="true" className="mx-1.5 text-[var(--text-muted)]">
            ·
          </span>
          <span>{avgMonthlyRate}% {t('monthlyRate')}</span>
        </p>
      </div>

      <div className="mt-5 h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 4, left: -18, bottom: 0 }}
            barCategoryGap="24%"
          >
            <YAxis
              domain={[0, 100]}
              ticks={[0, 50, 100]}
              tickFormatter={(value) => `${value}%`}
              axisLine={false}
              tickLine={false}
              tick={{
                fill: 'var(--text-muted)',
                fontSize: 11,
                fontWeight: 500,
              }}
            />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: 'var(--text-muted)',
                fontSize: 12,
                fontWeight: 600,
              }}
              dy={8}
            />
            <Tooltip cursor={{ fill: 'transparent' }} content={<MonthTooltip />} />
            <Bar
              dataKey="rate"
              radius={[12, 12, 12, 12]}
              maxBarSize={38}
              background={{ fill: 'var(--bg-surface-muted)', radius: 12 }}
              isAnimationActive
              animationDuration={350}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.key}
                  fill={entry.isCurrent ? 'var(--accent-primary)' : 'var(--accent-primary)'}
                  fillOpacity={entry.isCurrent ? 1 : 0.62}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-6 gap-1 sm:gap-1.5 border-t border-[var(--border-subtle)] pt-3 text-center">
        {data.map((item) => (
          <div key={`summary-${item.key}`} className="min-w-0">
            <div className="text-[10px] sm:text-[11px] font-semibold text-[var(--text-primary)] tabular-nums truncate">
              {item.rate}%
            </div>
            <div className="text-[9px] sm:text-[10px] text-[var(--text-muted)] tabular-nums truncate">
              {item.checkIns}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
