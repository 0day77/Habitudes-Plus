import { Plus, Layers } from 'lucide-react';
import { translate } from '../../utils/i18n.js';

export function EmptyHabitsState({ onCreate, language = 'en' }) {
  const t = (key) => translate(language, key);
  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-12 text-center sm:px-10 sm:py-16">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]">
        <Layers className="h-7 w-7" strokeWidth={2} />
      </div>
      <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
        {t('noHabitsYet')}
      </h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
        {t('emptyHabitBody')}
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 text-sm font-semibold text-[var(--accent-primary-ink)] transition-opacity hover:opacity-90 whitespace-nowrap shrink-0"
      >
        <Plus className="h-4 w-4" strokeWidth={2.5} />
        <span>{t('addFirstHabit')}</span>
      </button>
    </div>
  );
}
