import { useSearchParams } from 'react-router-dom';
import { Sparkles, Star } from 'lucide-react';
import { MovieCard } from '@/components/MovieCard';
import { EmptyState, SkeletonCard } from '@/components/states';
import { useDiscover } from '@/data/hooks';

const YEARS = ['All', '2026', '2025', '2024', '2023', '2022'] as const;
const RATINGS = [
  { id: 'any', label: 'Any rating', min: 0 },
  { id: 'good', label: '7.0+', min: 7 },
  { id: 'great', label: '8.0+', min: 8 },
  { id: 'elite', label: '8.5+', min: 8.5 },
] as const;

const GENRES = [
  'All', 'Action', 'Adventure', 'Comedy', 'Crime', 'Drama', 'Fantasy', 'Horror',
  'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'Western',
];

export function DiscoverPage() {
  const [params, setParams] = useSearchParams();

  const type = params.get('type') === 'tv' ? 'tv' : 'movie';
  const genre = params.get('genre') ?? 'All';
  const year = params.get('year') ?? 'All';
  const minRating = Number(params.get('rating') ?? 0);

  const { titles, loading } = useDiscover({ type, genre, year, minRating });

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    setParams(next, { replace: true });
  };

  const pill = (active: boolean) =>
    `shrink-0 rounded-full px-4 py-1.5 text-sm font-medium ring-1 transition-all ${
      active
        ? 'bg-accent text-white ring-accent shadow-lg shadow-accent/25'
        : 'bg-surface-raised text-neutral-400 ring-white/10 hover:text-white hover:ring-white/25'
    }`;

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <div className="animate-fade-in-up">
        <span className="inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent-soft ring-1 ring-accent/30">
          <Sparkles className="h-3.5 w-3.5" />
          Discover
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Filter your perfect watch
        </h1>
        <p className="mt-2 text-sm text-neutral-400 sm:text-base">
          Combine genre, year, rating and type to narrow the catalog.
        </p>
      </div>

      <div className="mt-8 space-y-4 rounded-2xl bg-surface-raised p-5 ring-1 ring-white/5">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {GENRES.map((g) => (
            <button key={g} onClick={() => update('genre', g)} className={pill(genre === g)}>
              {g}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
            {YEARS.map((y) => (
              <button key={y} onClick={() => update('year', y)} className={pill(year === y)}>
                {y}
              </button>
            ))}
          </div>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
            {RATINGS.map((r) => (
              <button
                key={r.id}
                onClick={() => update('rating', String(r.min))}
                className={pill(minRating === r.min)}
              >
                <Star className="mr-1 inline h-3 w-3" />
                {r.label}
              </button>
            ))}
          </div>
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
            <button onClick={() => update('type', 'movie')} className={pill(type === 'movie')}>
              Movies
            </button>
            <button onClick={() => update('type', 'tv')} className={pill(type === 'tv')}>
              TV
            </button>
          </div>
        </div>
      </div>

      <div className="mt-10">
        {loading ? (
          <div className="flex flex-wrap gap-6" aria-label="Loading titles">
            {Array.from({ length: 10 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : titles.length > 0 ? (
          <>
            <p className="mb-6 text-sm text-neutral-500">{titles.length} matches</p>
            <div className="flex flex-wrap gap-6">
              {titles.map((t) => (
                <MovieCard key={t.id} title={t} />
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            icon="film"
            title="No titles match those filters"
            description="Loosen a filter or two — try a wider year range or a lower minimum rating."
            action={{ label: 'Reset via Search', to: '/search' }}
          />
        )}
      </div>
    </main>
  );
}
