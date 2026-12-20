import { Plus, Pencil, Trash2 } from 'lucide-react';
import { HabitIcon } from '../habits/HabitIcon.jsx';

export function CategoryListPanel({
  categories,
  habits,
  onAdd,
  onEdit,
  onDelete,
  showHeader = true,
  title = 'Categories',
  subtitle = 'Organize habits and customize colors and icons',
  addLabel = 'Add Category',
}) {
  return (
    <div className="space-y-4">
      {showHeader ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
              {title}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 text-sm font-semibold text-[var(--accent-primary-ink)] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span>{addLabel}</span>
          </button>
        </div>
      ) : null}

      {categories.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-surface-muted)] px-4 py-6 text-center text-sm text-[var(--text-secondary)]">
          No categories yet. Add one to organize your habits.
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {categories.map((category) => {
            const count = habits.filter(
              (habit) => habit.category === category.name
            ).length;
            return (
              <div
                key={category.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--bg-surface-muted)] px-3.5 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#101812]"
                    style={{ backgroundColor: category.color || '#a3e088' }}
                  >
                    <HabitIcon
                      iconId={category.icon || 'folder'}
                      className="h-[18px] w-[18px]"
                      strokeWidth={2.3}
                    />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {category.name}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)] tabular-nums">
                      {count} {count === 1 ? 'habit' : 'habits'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEdit(category)}
                    aria-label={`Edit ${category.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <Pencil className="h-4 w-4" strokeWidth={2.1} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(category)}
                    aria-label={`Delete ${category.name}`}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={2.1} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
