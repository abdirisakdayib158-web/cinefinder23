const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

async function request<T>(path: string): Promise<T> {
  if (!API_URL) {
    throw new Error('VITE_API_URL is missing');
  }

  const response = await fetch(`${API_URL}${path}`);

  if (!response.ok) {
    throw new Error(`MovieBox API Error: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

import { useEffect, useState } from 'react';
import type { Title } from './types';

export interface MovieBoxItem {
  title: string;
  subject_id: string;
  detail_path?: string;
  cover?: string | null;
  rating?: string | number;
  year?: string | number | null;
}

export interface MovieBoxListResponse {
  page: number;
  per_page: number;
  total: number;
  items: MovieBoxItem[];
}

export const movieBox = {
  movies: (page = 1) =>
    request<MovieBoxListResponse>(
      `/movies?page=${page}&per_page=24`
    ),

  tvSeries: (page = 1) =>
    request<MovieBoxListResponse>(
      `/tv-series?page=${page}&per_page=24`
    ),

  search: (query: string, page = 1) =>
    request<{ query: string; page: number; results: MovieBoxItem[] }>(
      `/search?q=${encodeURIComponent(query)}&page=${page}&per_page=20`
    ),

  detail: (id: string) =>
    request<any>(`/detail/${encodeURIComponent(id)}`),

  episodes: (id: string) =>
    request<any>(`/episodes/${encodeURIComponent(id)}`),

  streams: (id: string, season = 0, episode = 0) =>
    request<any>(
      `/api/stream/${encodeURIComponent(id)}?se=${season}&ep=${episode}`
    ),

  captions: (id: string, season = 0, episode = 0, streamId?: string) => {
    const params = new URLSearchParams({
      se: String(season),
      ep: String(episode),
    });

    if (streamId) {
      params.set('stream_id', streamId);
    }

    return request<any>(
      `/api/stream/${encodeURIComponent(id)}/captions?${params}`
    );
  },
};

type MovieBoxStatus = 'loading' | 'live' | 'error';

function useMovieBoxList(
  fetcher: (api: typeof movieBox) => Promise<MovieBoxListResponse>,
): { titles: Title[]; loading: boolean; status: MovieBoxStatus } {
  const [titles, setTitles] = useState<Title[]>([]);
  const [status, setStatus] = useState<MovieBoxStatus>('loading');

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    fetcher(movieBox)
      .then((res) => {
        if (controller.signal.aborted) return;
        setTitles(
          (res.items || []).map((item) => ({
            id: `moviebox-${item.subject_id}`,
            title: item.title || 'Unknown title',
            year: Number(String(item.year ?? '').slice(0, 4)) || 0,
            type: 'movie' as const,
            rating: Number(item.rating) || 0,
            runtime: '',
            genres: [],
            overview: '',
            poster: item.cover || '',
            backdrop: item.cover || '',
            trailerUrl: '',
            director: '',
            cast: [],
            tagline: '',
          })),
        );
        setStatus('live');
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setTitles([]);
        setStatus('error');
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { titles, loading: status === 'loading', status };
}

export function useMovieBoxMovies() {
  return useMovieBoxList((api) => api.movies(1));
}

export function useMovieBoxTV() {
  return useMovieBoxList((api) => api.tvSeries(1));
}

export function useMovieBoxSearch(query: string): { titles: Title[]; loading: boolean } {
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
    movieBox
      .search(trimmed)
      .then((res) => {
        if (controller.signal.aborted) return;
        setTitles(
          (res.results || []).map((item) => ({
            id: `moviebox-${item.subject_id}`,
            title: item.title || 'Unknown title',
            year: Number(String(item.year ?? '').slice(0, 4)) || 0,
            type: 'movie' as const,
            rating: Number(item.rating) || 0,
            runtime: '',
            genres: [],
            overview: '',
            poster: item.cover || '',
            backdrop: item.cover || '',
            trailerUrl: '',
            director: '',
            cast: [],
            tagline: '',
          })),
        );
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setTitles([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [query]);

  return { titles, loading };
}
