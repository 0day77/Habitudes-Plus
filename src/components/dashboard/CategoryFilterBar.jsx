import { motion } from 'framer-motion';
import { HabitIcon } from '../habits/HabitIcon.jsx';

export function CategoryFilterBar({ filters, selected, onSelect }) {
  return (
    <div
      role="tablist"
      aria-label="Filter habits by category"
      className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 min-w-0"
    >
      {filters.map((filter) => {
        const isActive = selected === filter.value;
        return (
          <button
            key={filter.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(filter.value)}
            style={isActive && filter.color ? { color: '#101812' } : undefined}
            className={`relative h-10 rounded-full px-4 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isActive
                ? 'text-[var(--accent-primary-ink)]'
                : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)]'
            }`}
          >
            {isActive ? (
              <motion.span
                layoutId="activeFilterPill"
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 rounded-full bg-[var(--accent-primary)]"
                style={
                  filter.color ? { backgroundColor: filter.color } : undefined
                }
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {filter.icon ? (
                <HabitIcon
                  iconId={filter.icon}
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={2.3}
                />
              ) : null}
              <span>{filter.label}</span>
              <span
                className={`text-xs tabular-nums ${
                  isActive ? 'opacity-80' : 'text-[var(--text-muted)]'
                }`}
              >
                {filter.count}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
