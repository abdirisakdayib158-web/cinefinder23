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
