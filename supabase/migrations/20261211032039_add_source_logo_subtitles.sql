/*
# Add provider logo and subtitle metadata to streaming_sources

1. Purpose
- Supports the Phase 4 "Watch Now" interface: provider logos, and explicit
  language / subtitle metadata for each availability entry.

2. Modified Tables
- `streaming_sources`
  - `logo_path` (text, nullable) — TMDB image path for the provider logo;
    the browser renders it from image.tmdb.org. Nullable because not every
    provider supplies a logo.
  - `subtitles` (text, nullable) — subtitle languages known from the provider
    entry, e.g. "en, es". Null when unknown; the UI hides the row in that case.

3. Security
- No policy changes: table remains public-read via RLS, browser writes stay
  revoked. New columns are readable through the existing SELECT grant.
*/

ALTER TABLE streaming_sources ADD COLUMN IF NOT EXISTS logo_path text;
ALTER TABLE streaming_sources ADD COLUMN IF NOT EXISTS subtitles text;
