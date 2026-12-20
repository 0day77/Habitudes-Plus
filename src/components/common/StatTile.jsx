export function StatTile({ label, value, hint, tone = 'default' }) {
  const toneColor =
    tone === 'streak'
      ? 'text-[var(--accent-streak)]'
      : tone === 'accent'
      ? 'text-[var(--accent-primary)]'
      : 'text-[var(--text-primary)]';

  return (
    <div className="rounded-2xl bg-[var(--bg-surface-muted)] px-3.5 py-3 min-w-0">
      <div className="text-xs font-medium text-[var(--text-secondary)] truncate">
        {label}
      </div>
      <div
        className={`mt-1 font-display text-2xl font-bold leading-tight tabular-nums ${toneColor}`}
      >
        {value}
      </div>
      {hint ? (
        <div className="mt-0.5 text-xs text-[var(--text-muted)] truncate tabular-nums">
          {hint}
        </div>
      ) : null}
    </div>
  );
}
