import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

/**
 * Reads verified streaming sources from the database for a given title.
 * Rows are written exclusively by the streaming-sources edge function, which
 * only stores links returned by authorized providers (never invented) and
 * only after URL verification.
 */

export type AvailabilityType = 'free' | 'ads' | 'paid' | 'rent' | 'buy';

export interface StreamingSource {
  id: string;
  sourceName: string;
  sourceUrl: string;
  country: string;
  language: string;
  availabilityType: AvailabilityType;
  isVerified: boolean;
  verifiedAt: string | null;
  logoPath: string | null;
  subtitles: string | null;
  embeddable: boolean;
}

interface Row {
  id: string;
  source_name: string;
  source_url: string;
  country: string;
  language: string;
  availability_type: AvailabilityType;
  is_verified: boolean;
  verified_at: string | null;
  logo_path: string | null;
  subtitles: string | null;
  embeddable: boolean;
}

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

export const providerLogoUrl = (path: string | null) =>
  path ? `https://image.tmdb.org/t/p/w92${path}` : '';

export function useStreamingSources(
  tmdbId: number | undefined,
  mediaType: 'movie' | 'tv',
  title?: string,
) {
  const [sources, setSources] = useState<StreamingSource[]>([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchedAt, setSearchedAt] = useState<number | null>(null);

  const load = useCallback(async (signal: { cancelled: boolean }) => {
    if (!tmdbId) {
      setSources([]);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('streaming_sources')
      .select(
        'id, source_name, source_url, country, language, availability_type, is_verified, verified_at, logo_path, subtitles, embeddable',
      )
      .eq('tmdb_id', tmdbId)
      .eq('media_type', mediaType)
      .eq('is_verified', true)
      .order('availability_type', { ascending: true }) // free and ads first
      .limit(100);
    if (signal.cancelled) return;
    if (error) {
      setSources([]);
    } else {
      setSources(
        ((data ?? []) as Row[]).map((r) => ({
          id: r.id,
          sourceName: r.source_name,
          sourceUrl: r.source_url,
          country: r.country,
          language: r.language,
          availabilityType: r.availability_type,
          isVerified: r.is_verified,
          verifiedAt: r.verified_at,
          logoPath: r.logo_path,
          subtitles: r.subtitles,
          embeddable: r.embeddable,
        })),
      );
    }
    setLoading(false);
  }, [tmdbId, mediaType]);

  useEffect(() => {
    const signal = { cancelled: false };
    load(signal);
    return () => {
      signal.cancelled = true;
    };
  }, [load]);

  /** On-demand "Find Free Sources": asks the server to fetch + verify fresh rows. */
  const findFreeSources = useCallback(async () => {
    if (!tmdbId) return;
    setSearching(true);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/streaming-sources`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ action: 'find-free', tmdbId, mediaType, title: title ?? '' }),
        },
      );
      if (res.ok) {
        setSearchedAt(Date.now());
        await load({ cancelled: false });
      }
    } finally {
      setSearching(false);
    }
  }, [tmdbId, mediaType, title, load]);

  return { sources, loading, searching, searchedAt, findFreeSources };
}

export function groupSources(sources: StreamingSource[]) {
  // FREE-ONLY: paid/rent/buy sources are excluded from the interface entirely.
  const free = sources.filter((s) => s.availabilityType === 'free');
  const ads = sources.filter((s) => s.availabilityType === 'ads');
  return { free, ads };
}
