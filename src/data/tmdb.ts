import type { CastMember, Title } from './types';

/**
 * TMDB data layer. All requests go through the `tmdb-proxy` edge function so
 * the TMDB API key is never exposed to the browser. When the proxy is not yet
 * configured with a key, callers fall back to the Phase 1 placeholder catalog.
 */

const PROXY_URL = `${import.meta.env.VITE_SUPABASE_URL ?? ''}/functions/v1/tmdb-proxy`;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

const IMG = 'https://image.tmdb.org/t/p';
export const tmdbImage = (
  path: string | null | undefined,
  size: 'w500' | 'w1280' | 'original' = 'w500',
) =>
  path ? `${IMG}/${size}${path}` : '';

export const isTmdbId = (id: string) => /^\d+$/.test(id);

export class TmdbUnavailableError extends Error {
  constructor(message = 'TMDB is not configured') {
    super(message);
    this.name = 'TmdbUnavailableError';
  }
}

/** Thrown when TMDB responds 404 — the id is valid-looking but has no title. */
export class TmdbNotFoundError extends Error {
  constructor(message = 'Title not found on TMDB') {
    super(message);
    this.name = 'TmdbNotFoundError';
  }
}

interface FetchOptions {
  page?: number;
  query?: string;
  genre?: number;
  year?: number;
  minRating?: number;
  sortBy?: string;
}

export async function tmdbFetch<T>(
  path: string,
  opts: FetchOptions = {},
  signal?: AbortSignal,
): Promise<T> {
  const url = new URL(PROXY_URL);
  url.searchParams.set('path', path);
  if (opts.page) url.searchParams.set('page', String(opts.page));
  if (opts.query) url.searchParams.set('query', opts.query);
  if (opts.genre) url.searchParams.set('with_genres', String(opts.genre));
  if (opts.year) {
    url.searchParams.set(
      path.startsWith('tv') ? 'first_air_date_year' : 'primary_release_year',
      String(opts.year),
    );
  }
  if (opts.minRating) url.searchParams.set('vote_average.gte', String(opts.minRating));
  if (opts.sortBy) url.searchParams.set('sort_by', opts.sortBy);

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${ANON_KEY}`,
      'Content-Type': 'application/json',
    },
    signal,
  });

  if (res.status === 503) throw new TmdbUnavailableError();
  if (res.status === 404) throw new TmdbNotFoundError();
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? `Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

// ---- Raw TMDB response shapes ----

export interface TmdbListItem {
  id: number;
  title?: string;
  name?: string;
  media_type?: 'movie' | 'tv';
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  genre_ids?: number[];
}

export interface TmdbListResponse {
  page: number;
  results: TmdbListItem[];
  total_pages: number;
  total_results: number;
}

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbDetail extends TmdbListItem {
  tagline?: string;
  runtime?: number;
  episode_run_time?: number[];
  genres?: TmdbGenre[];
  status?: string;
  number_of_seasons?: number;
}

export interface TmdbCredits {
  cast: { id: number; name: string; character?: string; profile_path?: string | null; order: number }[];
  crew: { id: number; name: string; job: string }[];
}

export interface TmdbVideos {
  results: { key: string; site: string; type: string; official?: boolean; name: string }[];
}

// ---- Mapping to the app's Title model ----

const runtimeLabel = (mins: number) =>
  `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`;

export function mapListItem(item: TmdbListItem): Title | null {
  const type = item.media_type === 'tv' || (!item.title && item.name !== undefined) ? 'tv' : 'movie';
  const name = item.title ?? item.name;
  if (!name) return null;
  const date = item.release_date ?? item.first_air_date;
  return {
    id: `tmdb-${type}-${item.id}`,
    tmdbId: item.id,
    title: name,
    year: date ? Number(date.slice(0, 4)) : 0,
    type,
    rating: item.vote_average ?? 0,
    runtime: type === 'tv' ? 'Series' : '',
    genres: [],
    overview: item.overview ?? '',
    poster: tmdbImage(item.poster_path),
    backdrop: tmdbImage(item.backdrop_path, 'w1280'),
    trailerUrl: '',
    director: '',
    cast: [] as CastMember[],
    tagline: '',
  };
}

export function mapDetail(
  detail: TmdbDetail,
  credits?: TmdbCredits,
  videos?: TmdbVideos,
): Title {
  const type = detail.title ? 'movie' : 'tv';
  const name = detail.title ?? detail.name ?? 'Unknown';
  const date = detail.release_date ?? detail.first_air_date;
  const trailer = videos?.results.find((v) => v.site === 'YouTube' && v.type === 'Trailer');
  const runtime =
    type === 'movie'
      ? detail.runtime
        ? runtimeLabel(detail.runtime)
        : ''
      : detail.episode_run_time?.[0]
        ? `${detail.episode_run_time[0]}m / ep`
        : 'Series';

  return {
    id: `tmdb-${type}-${detail.id}`,
    tmdbId: detail.id,
    title: name,
    year: date ? Number(date.slice(0, 4)) : 0,
    endYear: type === 'tv' ? undefined : undefined,
    type,
    rating: detail.vote_average ?? 0,
    runtime,
    genres: (detail.genres ?? []).map((g) => g.name),
    overview: detail.overview ?? '',
    poster: tmdbImage(detail.poster_path),
    backdrop: tmdbImage(detail.backdrop_path, 'w1280'),
    trailerUrl: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : '',
    trailerKey: trailer?.key,
    director:
      credits?.crew.find((c) => c.job === 'Director')?.name ??
      credits?.crew.find((c) => c.job === 'Executive Producer')?.name ??
      '',
    cast: (credits?.cast ?? []).slice(0, 12).map((c, i) => ({
      id: `cast-${c.id}`,
      name: c.name,
      role: c.character ?? '',
      photo: c.profile_path ? tmdbImage(c.profile_path, 'w500') : CAST_FALLBACK[i % CAST_FALLBACK.length],
    })),
    tagline: detail.tagline ?? '',
  };
}

const CAST_FALLBACK = [
  'https://images.pexels.com/photos/32349722/pexels-photo-32349722.jpeg?auto=compress&cs=tinysrgb&w=300&h=375&fit=crop',
  'https://images.pexels.com/photos/9098728/pexels-photo-9098728.jpeg?auto=compress&cs=tinysrgb&w=300&h=375&fit=crop',
];

export const TMDB_GENRES: { movie: Record<string, string>; tv: Record<string, string> } = {
  movie: {
    '28': 'Action', '12': 'Adventure', '16': 'Animation', '35': 'Comedy', '80': 'Crime',
    '99': 'Documentary', '18': 'Drama', '10751': 'Family', '14': 'Fantasy', '36': 'History',
    '27': 'Horror', '10402': 'Music', '9648': 'Mystery', '10749': 'Romance',
    '878': 'Sci-Fi', '53': 'Thriller', '10752': 'War', '37': 'Western',
  },
  tv: {
    '10759': 'Action', '16': 'Animation', '35': 'Comedy', '80': 'Crime', '99': 'Documentary',
    '18': 'Drama', '10751': 'Family', '10762': 'Kids', '9648': 'Mystery', '10763': 'News',
    '10764': 'Reality', '10765': 'Sci-Fi', '10766': 'Soap', '10767': 'Talk', '10768': 'War',
    '37': 'Western',
  },
};

export const genreIdsToNames = (type: 'movie' | 'tv', ids: number[] = []) =>
  ids.map((id) => TMDB_GENRES[type][String(id)]).filter(Boolean);
