import { MovieCard } from '@/components/MovieCard';
import { EmptyState, SkeletonCard } from '@/components/states';
import {
  useMovieBoxMovies,
  useMovieBoxTV
} from '@/data/movieboxHooks';

interface CatalogPageProps {
  heading: string;
  subheading: string;
  path: string;
  emptyTitle?: string;
}

export function CatalogPage({ heading, subheading, path, emptyTitle }: CatalogPageProps) {
const isTV = path === 'tv';

const movies = useMovieBoxMovies();
const series = useMovieBoxTV();

const selected = isTV ? series : movies;

const popular = {
  titles: selected.titles,
  status: selected.loading ? 'loading' : 'live',
};

const topRated = {
  titles: [],
  status: 'live',
};

const loading = selected.loading;

  const loading = popular.status === 'loading' || topRated.status === 'loading';

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <div className="animate-fade-in-up">
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {heading}
        </h1>
        <p className="mt-2 text-sm text-neutral-400 sm:text-base">{subheading}</p>
      </div>

      {loading ? (
        <div className="mt-10 flex flex-wrap gap-6" aria-label="Loading titles">
          {Array.from({ length: 12 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <>
          <section className="mt-10">
            <h2 className="mb-5 font-display text-lg font-semibold text-white">
              Popular
              <span className="mt-2 block h-0.5 w-8 rounded-full bg-accent" />
            </h2>
            {popular.titles.length > 0 ? (
              <div className="flex flex-wrap gap-6">
                {popular.titles.map((t) => (
                  <MovieCard key={t.id} title={t} />
                ))}
              </div>
            ) : (
              <EmptyState icon="film" title={emptyTitle ?? 'Nothing here yet'} description="Popular titles are unavailable right now." />
            )}
          </section>

          <section className="mt-14">
            <h2 className="mb-5 font-display text-lg font-semibold text-white">
              Top Rated
              <span className="mt-2 block h-0.5 w-8 rounded-full bg-accent" />
            </h2>
            {topRated.titles.length > 0 ? (
              <div className="flex flex-wrap gap-6">
                {topRated.titles.map((t) => (
                  <MovieCard key={t.id} title={t} />
                ))}
              </div>
            ) : (
              <EmptyState icon="film" title={emptyTitle ?? 'Nothing here yet'} description="Top-rated titles are unavailable right now." />
            )}
          </section>
        </>
      )}

    </main>
  );
}

export function MoviesPage() {
  return (
    <CatalogPage
      heading="Movies"
      subheading="Blockbusters, festival darlings and everything in between."
      path="movie"
    />
  );
}

export function TVPage() {
  return (
    <CatalogPage
      heading="TV Shows"
      subheading="Binge-worthy series across every genre."
      path="tv"
    />
  );
}
