import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { translate } from '../../utils/i18n.js';

function WeekTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) {
    return null;
  }
  const item = payload[0].payload;
  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-rail)] px-3 py-2 shadow-lg">
      <div className="text-xs font-semibold text-[var(--text-primary)]">
        {item.fullLabel}
      </div>
      <div className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
        {item.isFuture
          ? `${item.scheduled} scheduled`
          : `${item.completed}/${item.scheduled} habits · ${item.rate}%`}
      </div>
    </div>
  );
}

export function WeeklyProgressChart({
  data,
  weekOffset,
  language = 'en',
  onPrevWeek,
  onNextWeek,
  onJumpCurrentWeek,
}) {
  const t = (key) => translate(language, key);
  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 min-w-0 overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {t('weeklyProgress')}
          </h2>
          <p className="mt-1 text-xs font-medium text-[var(--text-secondary)] tabular-nums">
            <span>{data.label}</span>
            <span aria-hidden="true" className="mx-1.5 text-[var(--text-muted)]">
              ·
            </span>
            <span>{data.totalCompleted} completed</span>
            <span aria-hidden="true" className="mx-1.5 text-[var(--text-muted)]">
              ·
            </span>
            <span>{data.averageRate}% avg</span>
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {weekOffset < 0 ? (
            <button
              type="button"
              onClick={onJumpCurrentWeek}
              className="h-9 rounded-full bg-[var(--bg-surface-muted)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--accent-primary-soft)] transition-colors whitespace-nowrap shrink-0"
            >
              This week
            </button>
          ) : null}
          <button
            type="button"
            onClick={onPrevWeek}
            aria-label="Previous week"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={2.4} />
          </button>
          <button
            type="button"
            disabled={weekOffset >= 0}
            onClick={onNextWeek}
            aria-label="Next week"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2.4} />
          </button>
        </div>
      </div>

      <div className="mt-5 h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data.days}
            margin={{ top: 8, right: 4, left: -18, bottom: 0 }}
            barCategoryGap="22%"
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
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: 'var(--text-muted)',
                fontSize: 12,
                fontWeight: 600,
              }}
              dy={8}
            />
            <Tooltip cursor={{ fill: 'transparent' }} content={<WeekTooltip />} />
            <Bar
              dataKey="rate"
              radius={[12, 12, 12, 12]}
              maxBarSize={36}
              background={{ fill: 'var(--bg-surface-muted)', radius: 12 }}
              isAnimationActive
              animationDuration={350}
            >
              {data.days.map((entry) => (
                <Cell
                  key={entry.dateKey}
                  fill={
                    entry.isToday
                      ? 'var(--accent-primary)'
                      : entry.rate >= 70
                      ? 'var(--accent-primary)'
                      : 'var(--accent-streak)'
                  }
                  fillOpacity={entry.isFuture ? 0.2 : entry.isToday ? 1 : entry.rate >= 70 ? 0.72 : 0.78}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 sm:gap-1.5 border-t border-[var(--border-subtle)] pt-3 text-center">
        {data.days.map((day) => (
          <div key={`count-${day.dateKey}`} className="min-w-0">
            <div className="text-[10px] sm:text-[11px] font-semibold text-[var(--text-primary)] tabular-nums truncate">
              {day.isFuture ? '-' : `${day.completed}/${day.scheduled}`}
            </div>
            <div className="text-[9px] sm:text-[10px] text-[var(--text-muted)] tabular-nums truncate">
              {day.isFuture ? '' : `${day.rate}%`}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
