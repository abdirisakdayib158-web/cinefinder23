import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { MovieCard } from '@/components/MovieCard';
import { EmptyState, SkeletonCard } from '@/components/states';
import { useMovieBoxSearch } from '@/data/movieboxHooks';
import { TITLES } from '@/data/titles';

type Tab = 'all' | 'movie' | 'tv';

const TABS: { id: Tab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'movie', label: 'Movies' },
  { id: 'tv', label: 'TV Shows' },
];

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const [input, setInput] = useState(query);
  const [debounced, setDebounced] = useState(query);
  const [tab, setTab] = useState<Tab>('all');

  // Debounce the typed input before it hits the API
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(input), 400);
    return () => window.clearTimeout(id);
  }, [input]);

  useEffect(() => {
    setParams(debounced ? { q: debounced } : {}, { replace: true });
  }, [debounced, setParams]);

 const {
  titles: results,
  loading
} = useMovieBoxSearch(debounced);

  const suggestions = useMemo(() => TITLES.slice(0, 6), []);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl text-center animate-fade-in-up">
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Find something <span className="text-accent">great</span> to watch
        </h1>
        <p className="mt-3 text-sm text-neutral-400 sm:text-base">
          Search thousands of movies and TV shows by title, or genre.
        </p>

        <div className="relative mt-8">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search for a movie or TV show…"
            autoFocus
            className="w-full rounded-2xl border border-white/10 bg-surface-raised py-4 pl-14 pr-14 text-base text-white shadow-xl shadow-black/30 outline-none transition-all placeholder:text-neutral-500 focus:border-accent/60 focus:ring-2 focus:ring-accent/25"
            aria-label="Search movies and TV shows"
          />
          {input && (
            <button
              onClick={() => setInput('')}
              aria-label="Clear search"
              className="absolute right-4 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {debounced && (
          <div className="mt-5 inline-flex rounded-full bg-surface-overlay p-1 ring-1 ring-white/10">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  tab === t.id ? 'bg-accent text-white' : 'text-neutral-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-10">
        {!debounced && (
          <div>
            <h2 className="mb-5 text-sm font-semibold uppercase tracking-widest text-neutral-500">
              Try searching for
            </h2>
            <div className="flex flex-wrap justify-center gap-3">
              {suggestions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setInput(s.title)}
                  className="rounded-full bg-surface-raised px-4 py-2 text-sm text-neutral-300 ring-1 ring-white/10 transition-all hover:ring-accent/50 hover:text-white"
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {debounced && loading && (
          <div className="flex flex-wrap gap-6" aria-label="Loading results">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {debounced && !loading && results.length > 0 && (
          <>
            <p className="mb-6 text-sm text-neutral-400">
              {results.length} result{results.length !== 1 && 's'} for{' '}
              <span className="font-semibold text-white">“{debounced}”</span>
            </p>
            <div className="flex flex-wrap gap-6">
              {results.map((t) => (
                <MovieCard key={t.id} title={t} />
              ))}
            </div>
          </>
        )}

        {debounced && !loading && results.length === 0 && (
          <EmptyState
            title="No matches found"
            description={`We couldn't find anything for “${debounced}”. Check the spelling, or try a different title or genre.`}
          />
        )}
      </div>
    </main>
  );
}
