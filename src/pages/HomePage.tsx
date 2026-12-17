import { Link } from 'react-router-dom';
import { Play, Info, Star, ChevronRight, TrendingUp } from 'lucide-react';
import { Carousel } from '@/components/Carousel';
import { SkeletonCard } from '@/components/states';
import {
  useMovieBoxMovies,
  useMovieBoxTV
} from '@/data/movieboxHooks';
import { tmdbImage } from '@/data/tmdb';
import type { Title } from '@/data/types';
import { GENRES } from '@/data/titles';

function HeroSkeleton() {
  return (
    <section className="relative min-h-[85vh] w-full overflow-hidden">
      <div className="absolute inset-0 bg-surface-raised animate-pulse-soft" />
      <div className="relative mx-auto flex min-h-[85vh] max-w-7xl flex-col justify-end px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="max-w-2xl space-y-4">
          <div className="h-6 w-40 rounded-full bg-surface-overlay" />
          <div className="h-12 w-3/4 rounded-lg bg-surface-overlay" />
          <div className="h-4 w-1/2 rounded bg-surface-overlay" />
          <div className="h-16 w-full rounded-lg bg-surface-overlay" />
          <div className="flex gap-3 pt-2">
            <div className="h-12 w-36 rounded-full bg-surface-overlay" />
            <div className="h-12 w-36 rounded-full bg-surface-overlay" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Hero({ title }: { title: Title }) {
  return (
    <section className="relative min-h-[85vh] w-full overflow-hidden">
      <img
        src={title.backdrop || title.poster}
        alt=""
        className="absolute inset-0 h-full w-full scale-105 object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/80 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-surface/60" />

      <div className="relative mx-auto flex min-h-[85vh] max-w-7xl flex-col justify-end px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="max-w-2xl animate-fade-in-up">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-accent-soft ring-1 ring-accent/30">
            <TrendingUp className="h-3.5 w-3.5" />
            #1 Trending this week
          </span>
          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            {title.title}
          </h1>
          {title.tagline && (
            <p className="mt-3 font-display text-sm italic text-neutral-400">{title.tagline}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-300">
            <span className="flex items-center gap-1.5 font-semibold text-amber-400">
              <Star className="h-4 w-4 fill-amber-400" />
              {title.rating.toFixed(1)}
            </span>
            {title.year > 0 && <span>{title.year}</span>}
            <span className="rounded border border-white/20 px-1.5 py-0.5 text-xs uppercase tracking-wide">
              {title.type === 'tv' ? 'Series' : 'HD Movie'}
            </span>
            {title.genres.length > 0 && (
              <span className="text-neutral-500">{title.genres.join(' • ')}</span>
            )}
          </div>

          {title.overview && (
            <p className="mt-5 max-w-xl text-sm leading-relaxed text-neutral-300 sm:text-base line-clamp-4">
              {title.overview}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to={`/title/${title.id}`}
              className="flex items-center gap-2 rounded-full bg-accent px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-accent/30 transition-all hover:scale-[1.03] hover:bg-accent-soft hover:shadow-accent/50"
            >
              <Play className="h-4 w-4 fill-white" />
              Watch Trailer
            </Link>
            <Link
              to={`/title/${title.id}`}
              className="flex items-center gap-2 rounded-full bg-white/10 px-7 py-3 text-sm font-semibold text-white ring-1 ring-white/20 backdrop-blur transition-all hover:bg-white/20"
            >
              <Info className="h-4 w-4" />
              More Info
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function GenreGrid() {
  return (
    <section>
      <h2 className="mb-5 font-display text-lg font-semibold tracking-tight text-white sm:text-xl">
        Browse by Genre
        <span className="mt-2 block h-0.5 w-8 rounded-full bg-accent" />
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-4">
        {GENRES.map((g) => (
          <Link
            key={g.id}
            to={`/discover?genre=${encodeURIComponent(g.name)}`}
            className="group relative h-24 overflow-hidden rounded-xl ring-1 ring-white/5 transition-all duration-300 hover:ring-accent/50 sm:h-28"
          >
            <img
              src={g.backdrop}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-black/60 transition-colors group-hover:bg-black/40" />
            <div className="absolute inset-0 flex flex-col justify-center px-4">
              <span className="font-display text-base font-semibold text-white sm:text-lg">{g.name}</span>
              <span className="mt-0.5 flex items-center gap-1 text-xs text-neutral-300">
                Explore
                <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function CarouselSkeleton({ label }: { label: string }) {
  return (
    <section>
      <div className="mb-5 h-6 w-48 rounded bg-surface-overlay animate-pulse-soft" />
      <h2 className="sr-only">{label}</h2>
      <div className="flex gap-3.5 overflow-hidden sm:gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </section>
  );
}

export function HomePage() {
const popular = useMovieBoxMovies();
const popularTV = useMovieBoxTV();

const trending = popular;
const nowPlaying = popular;
const topRated = popular;

  const hero = trending.titles[0];

  return (
    <div>
      {trending.status === 'loading' ? <HeroSkeleton /> : hero && <Hero title={hero} />}

      <main className="mx-auto -mt-10 max-w-7xl space-y-12 px-4 pb-24 sm:px-6 sm:space-y-14 lg:px-8">
        {trending.status === 'loading' ? (
          <CarouselSkeleton label="Trending Now" />
        ) : (
          <Carousel title="Trending Now" titles={trending.titles} viewAllTo="/discover" />
        )}

        {popular.status === 'loading' ? (
          <CarouselSkeleton label="Popular Movies" />
        ) : (
          <Carousel title="Popular Movies" titles={popular.titles} viewAllTo="/movies" />
        )}

        {nowPlaying.status === 'loading' ? (
          <CarouselSkeleton label="In Theaters" />
        ) : (
          <Carousel title="In Theaters" titles={nowPlaying.titles} viewAllTo="/movies" />
        )}

        {topRated.status === 'loading' ? (
          <CarouselSkeleton label="Top Rated" />
        ) : (
          <Carousel title="Top Rated" titles={topRated.titles} viewAllTo="/discover" />
        )}

        {popularTV.status === 'loading' ? (
          <CarouselSkeleton label="Popular TV Series" />
        ) : (
          <Carousel title="Popular TV Series" titles={popularTV.titles} viewAllTo="/tv" />
        )}

        <GenreGrid />
      </main>
    </div>
  );
}
