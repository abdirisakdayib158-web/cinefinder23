import { SearchX, Film } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  icon?: 'search' | 'film';
  title: string;
  description: string;
  action?: { label: string; to: string };
}

export function EmptyState({ icon = 'search', title, description, action }: EmptyStateProps) {
  const Icon = icon === 'search' ? SearchX : Film;
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-16 text-center animate-fade-in-up">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-overlay ring-1 ring-white/10">
        <Icon className="h-7 w-7 text-neutral-500" />
      </div>
      <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-neutral-400">{description}</p>
      {action && (
        <Link
          to={action.to}
          className="mt-6 rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:bg-accent-soft hover:shadow-accent/40"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="w-40 shrink-0 sm:w-44 md:w-48" aria-hidden>
      <div className="aspect-[2/3] w-full animate-pulse-soft rounded-xl bg-surface-overlay" />
      <div className="mt-2.5 h-3.5 w-3/4 animate-pulse-soft rounded bg-surface-overlay" />
      <div className="mt-1.5 h-3 w-1/3 animate-pulse-soft rounded bg-surface-overlay" />
    </div>
  );
}
