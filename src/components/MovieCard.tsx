import { Link } from 'react-router-dom';
import { Star, Play, Plus, Check } from 'lucide-react';
import type { Title } from '@/data/types';

interface MovieCardProps {
  title: Title;
  size?: 'md' | 'lg';
}

export function MovieCard({ title, size = 'md' }: MovieCardProps) {
  return (
    <Link
      to={`/title/${title.id}`}
      className="group relative block w-40 shrink-0 sm:w-44 md:w-48"
      aria-label={`${title.title} (${title.year})`}
    >
      <div className="relative overflow-hidden rounded-xl bg-surface-raised shadow-lg shadow-black/40 ring-1 ring-white/5 transition-all duration-300 group-hover:ring-accent/50 group-hover:shadow-xl group-hover:shadow-accent/10 group-hover:-translate-y-1">
        <img
          src={title.poster}
          alt={`${title.title} poster`}
          loading="lazy"
          className="aspect-[2/3] w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Hover quick actions */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-3 items-center justify-center gap-2 pb-4 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-white shadow-lg shadow-accent/40">
            <Play className="h-4 w-4 fill-white" />
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur">
            <Plus className="h-4 w-4" />
          </span>
        </div>

        <span className="absolute left-2 top-2 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur">
          {title.type === 'tv' ? 'Series' : 'Movie'}
        </span>
      </div>

      <div className="mt-2.5 px-0.5">
        <h3 className="truncate text-sm font-semibold text-neutral-100 transition-colors group-hover:text-white">
          {title.title}
        </h3>
        <div className="mt-0.5 flex items-center justify-between text-xs text-neutral-400">
          <span>{title.year}{title.type === 'tv' && !title.endYear ? '–' : ''}</span>
          <span className="flex items-center gap-1 text-amber-400">
            <Star className="h-3 w-3 fill-amber-400" />
            {title.rating.toFixed(1)}
          </span>
        </div>
      </div>
    </Link>
  );
}
