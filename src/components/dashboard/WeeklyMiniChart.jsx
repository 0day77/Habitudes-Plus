import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { formatWeekdayShort } from '../../utils/dateUtils.js';
import { translate } from '../../utils/i18n.js';

function WeeklyTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) {
    return null;
  }

  const item = payload[0].payload;

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-rail)] px-3 py-2 shadow-lg">
      <div className="text-xs font-semibold text-[var(--text-primary)]">
        {item.label}
      </div>
      <div className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
        {item.completed}/{item.total} habits · {item.rate}%
      </div>
    </div>
  );
}

export function WeeklyMiniChart({ data, language = 'en' }) {
  const t = (key) => translate(language, key);
  const { hasScheduled, chartData, averageRate } = useMemo(() => {
    const todayLabel = translate(language, 'today');
    const transformed = data.map((entry) => ({
      ...entry,
      label: entry.isToday ? todayLabel : formatWeekdayShort(entry.dateKey),
    }));
    const totalCompleted = data.reduce((sum, item) => sum + item.completed, 0);
    const totalScheduled = data.reduce((sum, item) => sum + item.total, 0);
    return {
      hasScheduled: totalScheduled > 0,
      chartData: transformed,
      averageRate:
        totalScheduled > 0 ? Math.round((totalCompleted / totalScheduled) * 100) : 0,
    };
  }, [data, language]);

  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
          {t('weeklyRhythm')}
        </h2>
        <span className="text-xs font-semibold text-[var(--text-secondary)] tabular-nums">
          {averageRate}% avg
        </span>
      </div>

      {hasScheduled ? (
        <div className="mt-4 h-[148px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 6, right: 0, left: 0, bottom: 0 }}
              barCategoryGap="20%"
            >
              <YAxis hide domain={[0, 100]} />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: 'var(--text-muted)',
                  fontSize: 12,
                  fontWeight: 500,
                }}
                dy={6}
              />
              <Tooltip
                cursor={{ fill: 'transparent' }}
                content={<WeeklyTooltip />}
              />
              <Bar
                dataKey="rate"
                radius={[12, 12, 12, 12]}
                maxBarSize={32}
                background={{ fill: 'var(--bg-surface-muted)', radius: 12 }}
                isAnimationActive
                animationDuration={400}
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.dateKey}
                    fill={
                      entry.isToday
                        ? 'var(--accent-primary)'
                        : entry.rate >= 70
                        ? 'var(--accent-primary-soft)'
                        : 'var(--text-muted)'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="mt-4 flex h-[148px] items-center justify-center rounded-2xl bg-[var(--bg-surface-muted)] px-4 text-center text-xs font-medium text-[var(--text-muted)]">
          Your 7-day completion bars will appear once you add a habit.
        </div>
      )}
    </div>
  );
}
