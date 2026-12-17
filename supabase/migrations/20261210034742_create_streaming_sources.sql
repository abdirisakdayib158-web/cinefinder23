/*
# Create streaming_sources table

1. Purpose
- Stores verified streaming availability links for movies and TV shows, keyed by
  TMDB id. Populated and refreshed exclusively by the `streaming-sources` edge
  function, which reads from authorized providers (TMDB Watch Provider data)
  and verifies each URL before it is shown to users.

2. New Tables
- `streaming_sources`
  - `id` (uuid, primary key, default gen_random_uuid)
  - `tmdb_id` (integer, not null) — TMDB movie or show id the link belongs to
  - `media_type` (text, not null, check in 'movie' | 'tv') — whether the id refers to a movie or series
  - `source_name` (text, not null) — display name of the provider, e.g. "Tubi"
  - `source_url` (text, not null) — direct deep link to the title at the provider
  - `country` (text, not null) — ISO 3166-1 alpha-2 region the link is valid in
  - `language` (text, not null, default 'en') — ISO 639-1 language of the availability entry
  - `availability_type` (text, not null, check in 'free' | 'ads' | 'paid' | 'rent' | 'buy') — how the title is offered
  - `is_verified` (boolean, not null, default false) — true only after the edge function verified the URL responds
  - `verified_at` (timestamptz) — when the last successful verification ran
  - `last_checked_at` (timestamptz) — when the URL was last probed, success or failure
  - `failure_count` (integer, not null, default 0) — consecutive failed verifications
  - `provider_id` (text) — stable identifier from the upstream provider, used for dedupe
  - `created_at` / `updated_at` (timestamptz)

3. Indexes
- Lookup by (tmdb_id, media_type) — the detail page read path
- Prune / verification queries by (is_verified, last_checked_at)
- Unique constraint on (tmdb_id, media_type, provider_id, country) so re-syncs
  update in place instead of duplicating rows.

4. Security
- Enable RLS on `streaming_sources`.
- Grant SELECT to `anon` and `authenticated` — the table is intentionally public
  read-only catalog data (no user-generated content), and the app has no sign-in.
- No client writes: INSERT/UPDATE/DELETE are not granted. Only the
  `service_role` (used by the edge function) may write, which bypasses RLS by
  design and keeps the table tamper-proof from the browser.
- Policy: SELECT allowed for anon + authenticated (public data, documented).
*/

CREATE TABLE IF NOT EXISTS streaming_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tmdb_id integer NOT NULL,
  media_type text NOT NULL CHECK (media_type IN ('movie', 'tv')),
  source_name text NOT NULL,
  source_url text NOT NULL,
  country text NOT NULL,
  language text NOT NULL DEFAULT 'en',
  availability_type text NOT NULL CHECK (availability_type IN ('free', 'ads', 'paid', 'rent', 'buy')),
  is_verified boolean NOT NULL DEFAULT false,
  verified_at timestamptz,
  last_checked_at timestamptz,
  failure_count integer NOT NULL DEFAULT 0,
  provider_id text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_streaming_sources_title
  ON streaming_sources (tmdb_id, media_type);

CREATE INDEX IF NOT EXISTS idx_streaming_sources_verification
  ON streaming_sources (is_verified, last_checked_at);

-- Dedupe key: one row per title/provider/region; re-syncs upsert in place.
CREATE UNIQUE INDEX IF NOT EXISTS uq_streaming_sources_entry
  ON streaming_sources (tmdb_id, media_type, provider_id, country);

ALTER TABLE streaming_sources ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON streaming_sources TO anon, authenticated;
GRANT SELECT ON streaming_sources TO service_role;

DROP POLICY IF EXISTS "Public read access to verified sources" ON streaming_sources;
CREATE POLICY "Public read access to verified sources"
ON streaming_sources
FOR SELECT
TO anon, authenticated
USING (true);
