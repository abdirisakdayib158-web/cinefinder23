export interface CastMember {
  id: string;
  name: string;
  role: string;
  photo: string;
}

export interface Title {
  id: string;
  tmdbId?: number;
  title: string;
  year: number;
  endYear?: number;
  type: 'movie' | 'tv';
  rating: number;
  runtime: string;
  genres: string[];
  overview: string;
  poster: string;
  backdrop: string;
  trailerUrl: string;
  director: string;
  cast: CastMember[];
  tagline: string;
  trailerKey?: string;
}

export interface Genre {
  id: string;
  name: string;
  backdrop: string;
  count: number;
}
