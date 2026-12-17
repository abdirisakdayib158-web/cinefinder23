import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Play, Star, Clock, Calendar, Plus, Check, Share2, Film,
  MonitorPlay, ArrowLeft, Search, Bookmark,
} from 'lucide-react';
import { Carousel } from '@/components/Carousel';
import { RatingStars } from '@/components/ui';
import { EmptyState, SkeletonCard } from '@/components/states';
import { useTitleDetail, useSimilarTitles } from '@/data/hooks';
import { useFavorites, useWatchlist } from '@/data/account';
import { useStreamingSources } from '@/data/streaming';
import { WhereToWatch } from './WatchNow';

export function TitlePage() {
  const { id } = useParams<{ id: string }>();
  const [retryTick, setRetryTick] = useState(0);
  const { title, status, errorMessage } = useTitleDetail(id, retryTick);
  const similar = useSimilarTitles(title);
  const [inFavorites, setInFavorites] = useState(false);
  const [inWatchlist, setInWatchlist] = useState(false);
  const [playingTrailer, setPlayingTrailer] = useState(false);
  const streaming = useStreamingSources(title?.tmdbId, title?.type ?? 'movie', title?.title);
  const [watching, setWatching] = useState(false);
  const favorites = useFavorites();
  const watchlist = useWatchlist();

  useEffect(() => {
    if (title) {
      setInFavorites(favorites.favorites.some((f) => f.title.id === title.id));
      setInWatchlist(watchlist.items.some((i: { title: { id: string } }) => i.title.id === title.id));
    }
  }, [title, favorites.favorites, watchlist.items]);

  useEffect(() => {
    setPlayingTrailer(false);
  }, [id]);

  if (status === 'loading') {
    return (
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-40">
        <div className="flex flex-col gap-8 md:flex-row">
          <div className="aspect-[2/3] w-48 animate-pulse-soft rounded-2xl bg-surface-overlay sm:w-56 md:w-64" />
          <div className="flex-1 space-y-4 pt-4">
            <div className="h-4 w-40 rounded bg-surface-overlay animate-pulse-soft" />
            <div className="h-12 w-2/3 rounded bg-surface-overlay animate-pulse-soft" />
            <div className="h-4 w-1/2 rounded bg-surface-overlay animate-pulse-soft" />
            <div className="h-24 w-full rounded bg-surface-overlay animate-pulse-soft" />
          </div>
        </div>
      </main>
    );
  }

  if (status === 'error') {
    return (
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-40">
        <EmptyState
          icon="film"
          title="Something went wrong"
          description={errorMessage || 'We had trouble loading this title. Please try again.'}
          action={{ label: 'Back to Home', to: '/' }}
        />
        <div className="flex justify-center">
          <button
            onClick={() => setRetryTick((t) => t + 1)}
            className="rounded-full bg-white/10 px-6 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (!title) {
    return (
      <main className="mx-auto max-w-7xl px-4 pb-24 pt-40">
        <EmptyState
          icon="film"
          title="Title not found"
          description="This movie or show may have been removed, or the link is incorrect."
          action={{ label: 'Back to Home', to: '/' }}
        />
      </main>
    );
  }

  const toggleFavorite = async () => {
    if (!title) return;
    const added = await favorites.toggle(title);
    setInFavorites(added);
  };

  const toggleWatchlist = async () => {
    if (!title) return;
    const added = await watchlist.toggle(title);
    setInWatchlist(added);
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      /* clipboard unavailable — ignore */
    }
  };

  const trailerEmbed = title.trailerKey
    ? `https://www.youtube.com/embed/${title.trailerKey}?autoplay=1`
    : '';

  return (
    <div>
      {/* Backdrop hero */}
      <section className="relative h-[55vh] min-h-[420px] w-full overflow-hidden sm:h-[65vh]">
        {(title.backdrop || title.poster) && (
          <img src={title.backdrop || title.poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/50 to-surface/30" />
        <Link
          to="/"
          className="absolute left-4 top-24 z-10 flex items-center gap-2 rounded-full bg-black/50 px-4 py-2 text-sm text-white backdrop-blur transition-colors hover:bg-accent sm:left-6 lg:left-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      </section>

      <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <div className="-mt-40 flex flex-col gap-8 sm:-mt-48 md:flex-row md:gap-10">
          {/* Poster */}
          <div className="mx-auto w-48 shrink-0 sm:w-56 md:mx-0 md:w-64 animate-fade-in-up">
            {title.poster && (
              <img
                src={title.poster}
                alt={`${title.title} poster`}
                className="aspect-[2/3] w-full rounded-2xl object-cover shadow-2xl shadow-black/60 ring-1 ring-white/10"
              />
            )}
            <button
              onClick={toggleFavorite}
              className={`mt-4 flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                inFavorites
                  ? 'bg-accent/15 text-accent-soft ring-1 ring-accent/40'
                  : 'bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20'
              }`}
            >
              {inFavorites ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {inFavorites ? 'In Favorites' : 'Add to Favorites'}
            </button>
            <button
              onClick={toggleWatchlist}
              className={`mt-2 flex w-full items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                inWatchlist
                  ? 'bg-accent/15 text-accent-soft ring-1 ring-accent/40'
                  : 'bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20'
              }`}
            >
              {inWatchlist ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
              {inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
            </button>
          </div>

          {/* Meta */}
          <div className="min-w-0 flex-1 pt-4 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
            {title.genres.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {title.genres.map((g) => (
                  <span
                    key={g}
                    className="rounded-full bg-surface-overlay px-3 py-1 text-xs font-medium text-neutral-300 ring-1 ring-white/10"
                  >
                    {g}
                  </span>
                ))}
              </div>
            )}
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {title.title}
            </h1>
            {title.tagline && (
              <p className="mt-2 font-display text-sm italic text-neutral-400">{title.tagline}</p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-300">
              <RatingStars rating={title.rating} size="md" />
              {title.year > 0 && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-neutral-500" />
                  {title.year}
                  {title.type === 'tv' && !title.endYear ? '–' : ''}
                </span>
              )}
              {title.runtime && (
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-neutral-500" />
                  {title.runtime}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Film className="h-4 w-4 text-neutral-500" />
                {title.type === 'tv' ? 'TV Series' : 'Movie'}
              </span>
            </div>

            {title.overview && (
              <>
                <h2 className="mt-8 font-display text-lg font-semibold text-white">Overview</h2>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-neutral-300 sm:text-base">
                  {title.overview}
                </p>
              </>
            )}

            {(title.director || true) && (
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {title.director && (
                  <div className="rounded-xl bg-surface-raised p-4 ring-1 ring-white/5">
                    <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500">
                      {title.type === 'tv' ? 'Showrunner / Directors' : 'Director'}
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-white">{title.director}</p>
                  </div>
                )}
                <div className="flex items-center gap-3 rounded-xl bg-surface-raised p-4 ring-1 ring-white/5">
                  <button
                    onClick={share}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white/10 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
                  >
                    <Share2 className="h-4 w-4" />
                    Share
                  </button>
                  <button
                    onClick={() => {
                      if (streaming.sources.some((s) => s.embeddable)) setWatching(true);
                      else document.getElementById('watch-now')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-colors hover:bg-accent-soft"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    Watch Now
                  </button>
                  {title.trailerKey && (
                    <button
                      onClick={() => {
                        setPlayingTrailer(true);
                        document.getElementById('trailer')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-accent py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-colors hover:bg-accent-soft"
                    >
                      <Play className="h-4 w-4 fill-white" />
                      Trailer
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Cast */}
        {title.cast.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 font-display text-xl font-semibold text-white">
              Cast
              <span className="mt-2 block h-0.5 w-8 rounded-full bg-accent" />
            </h2>
            <div className="no-scrollbar -mx-4 flex gap-5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
              {title.cast.map((member) => (
                <div key={member.id} className="w-28 shrink-0 text-center sm:w-32">
                  <img
                    src={member.photo}
                    alt={member.name}
                    loading="lazy"
                    className="aspect-square w-full rounded-full object-cover ring-2 ring-white/10 transition-all hover:ring-accent/60"
                  />
                  <p className="mt-3 truncate text-sm font-semibold text-white">{member.name}</p>
                  {member.role && <p className="truncate text-xs text-neutral-400">{member.role}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Trailer */}
        <section id="trailer" className="mt-16 scroll-mt-24">
          <h2 className="mb-6 font-display text-xl font-semibold text-white">
            Trailer
            <span className="mt-2 block h-0.5 w-8 rounded-full bg-accent" />
          </h2>
          {playingTrailer && trailerEmbed ? (
            <div className="aspect-video w-full overflow-hidden rounded-2xl ring-1 ring-white/10">
              <iframe
                src={trailerEmbed}
                title={`${title.title} trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : title.backdrop ? (
            <button
              onClick={() => setPlayingTrailer(true)}
              disabled={!trailerEmbed}
              className="group relative aspect-video w-full overflow-hidden rounded-2xl ring-1 ring-white/10 disabled:cursor-default"
            >
              <img
                src={title.backdrop}
                alt=""
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/50 transition-colors group-hover:bg-black/40" />
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent shadow-xl shadow-accent/40 transition-transform group-hover:scale-110">
                  <Play className="h-7 w-7 fill-white text-white" />
                </span>
                <span className="font-display text-sm font-semibold text-white">
                  {trailerEmbed ? `Play “${title.title}” Trailer` : 'Trailer coming soon for this title'}
                </span>
              </div>
            </button>
          ) : null}
        </section>

        {/* Streaming sources — verified data from the database */}
        <div id="watch-now" className="scroll-mt-24">
          <WhereToWatch
            sources={streaming.sources}
            loading={streaming.loading}
            searching={streaming.searching}
            searched={streaming.searchedAt !== null}
            onFindFree={streaming.findFreeSources}
            isLiveTitle={title.id.startsWith('tmdb-')}
            title={title}
            autoPlay={watching}
            onAutoPlayed={() => setWatching(false)}
          />
        </div>

        {/* Similar */}
        {similar.length > 0 && (
          <section className="mt-16">
            <Carousel title="More Like This" titles={similar} />
          </section>
        )}
      </main>
    </div>
  );
}

