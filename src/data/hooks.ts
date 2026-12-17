import { useEffect, useMemo, useState } from 'react';
import type { Title } from './types';
import {
  TITLES, findTitle as findPlaceholder, similarTitles as similarPlaceholder,
  searchTitles as searchPlaceholder,
} from './titles';
import { movieBox } from './moviebox';
import {
  mapDetail, mapListItem, genreIdsToNames,
  tmdbFetch, TMDB_GENRES, TmdbNotFoundError, TmdbUnavailableError,
  type TmdbCredits, type TmdbDetail, type TmdbListResponse, type TmdbVideos,
} from './tmdb';

const TMDB_MOVIE_GENRES = TMDB_GENRES.movie;
const TMDB_TV_GENRES = TMDB_GENRES.tv;

/** True once the TMDB proxy has responded successfully at least once. */
let tmdbAvailable = false;
export const isTmdbLive = () => tmdbAvailable;

type Status = 'loading' | 'live' | 'fallback' | 'not-found' | 'error';

/**
 * Fetches a TMDB list endpoint. Returns placeholder data while loading and as
 * a fallback when TMDB is unavailable, so the UI is never empty by surprise.
 */
export function useTmdbList(
  path: string | null,
  transform: (items: Title[]) => Title[] = (t) => t,
  fallback: Title[] = TITLES,
) {
  const [titles, setTitles] = useState<Title[]>([]);
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    if (!path) {
      setTitles([]);
      setStatus('loading');
      return;
    }
    const controller = new AbortController();
    setStatus('loading');
    tmdbFetch<TmdbListResponse>(path, {}, controller.signal)
      .then((res) => {
        tmdbAvailable = true;
        const mapped = res.results
          .map(mapListItem)
          .filter((t): t is Title => t !== null)
          .map((t) => ({ ...t, genres: t.genres }));
        setTitles(transform(mapped));
        setStatus('live');
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setTitles(transform(fallback));
        setStatus('fallback');
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  return { titles, status };
}

/** Debounced TMDB multi-search. Returns [] while idle. */
export function useTmdbSearch(query: string, tab: 'all' | 'movie' | 'tv') {
  const [titles, setTitles] = useState<Title[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setTitles([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    const path =
      tab === 'movie' ? 'search/movie' : tab === 'tv' ? 'search/tv' : 'search/multi';
    tmdbFetch<TmdbListResponse>(path, { query: trimmed }, controller.signal)
      .then((res) => {
        tmdbAvailable = true;
        setTitles(
          res.results
            .map(mapListItem)
            .filter((t): t is Title => t !== null && (tab === 'all' || t.type === tab)),
        );
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        // Fallback: search the placeholder catalog
        const local = searchPlaceholder(trimmed);
        setTitles(tab === 'all' ? local : local.filter((t) => t.type === tab));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [query, tab]);

  return { titles, loading };
}

/** Full detail: TMDB detail + credits + videos when live, placeholder otherwise. */
export function useTitleDetail(id: string | undefined, retryKey = 0) {
  const [title, setTitle] = useState<Title | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (!id) {
      setTitle(null);
      setStatus('loading');
      return;
    }
    const controller = new AbortController();
    // MovieBox detail integration
    if (id.startsWith('moviebox-')) {
      const subjectId = id.replace('moviebox-', '');

      setTitle(null);
      setStatus('loading');
      setErrorMessage('');

      movieBox.detail(subjectId)
        .then((detail) => {
          if (controller.signal.aborted) return;

          const genres = typeof detail.genre === 'string'
            ? detail.genre.split(',').map((g: string) => g.trim()).filter(Boolean)
            : [];

const mappedTitle: Title = {
            id: 'moviebox-' + detail.subject_id,
            title: detail.title || 'Unknown title',
            year: Number(detail.release_date?.slice(0, 4)) || 0,
            type: detail.subject_type === 1 ? 'movie' : 'tv',
            rating: Number(detail.imdb_rating) || 0,
            runtime: String(detail.duration || ''),
            genres,
            overview: detail.description || '',
            poster: detail.cover || '',
            backdrop: detail.cover || '',
            trailerUrl: '',
            director: '',
            cast: [],
            tagline: '',
          };

          setTitle(mappedTitle);
          setStatus('live');
        })
        .catch((err) => {
          if (controller.signal.aborted) return;

          setTitle(null);
          setErrorMessage(
            err instanceof Error
              ? err.message
              : 'Failed to load MovieBox details'
          );
          setStatus('error');
        });

      return () => controller.abort();
    }

    // Parse the id: "tmdb-<movie|tv>-<id>" from live data, legacy local ids otherwise
    const match = /^(tmdb-(?:movie|tv)-\d+)$/.exec(id);
    if (!match) {
      // Placeholder-era id: serve from local catalog
      setTitle(findPlaceholder(id) ?? null);
      setStatus('fallback');
      return;
    }

    const [, liveId] = match;
    const [, kind, tmdbId] = /^tmdb-(movie|tv)-(\d+)$/.exec(liveId)!;
    const paths = (suffix: string) =>
      kind === 'tv'
        ? [`tv/${tmdbId}${suffix}`, `movie/${tmdbId}${suffix}`]
        : [`movie/${tmdbId}${suffix}`, `tv/${tmdbId}${suffix}`];

    setStatus('loading');
    setErrorMessage('');
    const fetchFirst = <T,>(suffix: string) => {
      const [primary, secondary] = paths(suffix);
      return tmdbFetch<T>(primary, {}, controller.signal).catch((err) => {
        if (err instanceof TmdbNotFoundError) throw err;
        return tmdbFetch<T>(secondary, {}, controller.signal);
      });
    };

    Promise.all([
      fetchFirst<TmdbDetail>(''),
      fetchFirst<TmdbCredits>('/credits'),
      fetchFirst<TmdbVideos>('/videos'),
    ])
      .then(([detail, credits, videos]) => {
        tmdbAvailable = true;
        setTitle(mapDetail(detail, credits, videos));
        setStatus('live');
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (err instanceof TmdbNotFoundError) {
          // Both movie and tv lookups came back empty — genuinely no such title
          setTitle(null);
          setStatus('not-found');
          return;
        }
        if (err instanceof TmdbUnavailableError) {
          // TMDB not configured — fall back to the placeholder catalog gracefully
          const local = TITLES.find((t) => t.tmdbId === Number(tmdbId));
          setTitle(local ?? null);
          setStatus(local ? 'fallback' : 'not-found');
          return;
        }
        // API or network failure — surface a real error, not "not found"
        setTitle(null);
        setErrorMessage(
          'We had trouble reaching the movie database. Check your connection and try again.',
        );
        setStatus('error');
      });

    return () => controller.abort();
  }, [id, retryKey]);

  return { title, status, errorMessage };
}

/** Similar titles for a TMDB id, falling back to placeholder similarity. */
export function useSimilarTitles(title: Title | null) {
  const [titles, setTitles] = useState<Title[]>([]);

  const isLiveTmdb = title?.id.startsWith('tmdb-') ?? false;
  const tmdbId = title?.tmdbId;

  useEffect(() => {
    if (!title) {
      setTitles([]);
      return;
    }
    if (!isLiveTmdb || !tmdbId) {
      setTitles(similarPlaceholder(title));
      return;
    }
    const controller = new AbortController();
    const path = title.type === 'tv' ? `tv/${tmdbId}/similar` : `movie/${tmdbId}/similar`;
    tmdbFetch<TmdbListResponse>(path, {}, controller.signal)
      .then((res) => {
        setTitles(
          res.results
            .map(mapListItem)
            .filter((t): t is Title => t !== null)
            .slice(0, 12),
        );
      })
      .catch(() => setTitles(similarPlaceholder(title)));
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title?.id]);

  return titles;
}

/** Catalog browse with genre / year / rating / type filters via discover endpoints. */
export function useDiscover(opts: {
  type: 'movie' | 'tv';
  genre?: string;
  year?: string;
  minRating?: number;
  page?: number;
}) {
  const [titles, setTitles] = useState<Title[]>([]);
  const [loading, setLoading] = useState(true);

  const genreId = useMemo(() => {
    if (!opts.genre || opts.genre === 'All') return undefined;
    const table = opts.type === 'tv' ? TMDB_TV_GENRES : TMDB_MOVIE_GENRES;
    const entry = Object.entries(table).find(([, name]) => name === opts.genre);
    return entry ? Number(entry[0]) : undefined;
  }, [opts.genre, opts.type]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    const year = opts.year && opts.year !== 'All' ? Number(opts.year) : undefined;
    tmdbFetch<TmdbListResponse>(`discover/${opts.type}`, {
      genre: genreId,
      year,
      minRating: opts.minRating || undefined,
      page: opts.page,
      sortBy: 'popularity.desc',
    }, controller.signal)
      .then((res) => {
        tmdbAvailable = true;
        setTitles(
          res.results
            .map(mapListItem)
            .filter((t): t is Title => t !== null)
            .map((t) => ({ ...t, genres: genreIdsToNames(t.type, []) })),
        );
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        // Fallback: filter placeholder catalog client-side
        const filtered = TITLES.filter((t) => {
          if (t.type !== opts.type) return false;
          if (opts.genre && opts.genre !== 'All' && !t.genres.includes(opts.genre)) return false;
          if (year && t.year !== year) return false;
          if (opts.minRating && t.rating < opts.minRating) return false;
          return true;
        });
        setTitles(filtered);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [opts.type, genreId, opts.year, opts.minRating, opts.page]);

  return { titles, loading };
}
