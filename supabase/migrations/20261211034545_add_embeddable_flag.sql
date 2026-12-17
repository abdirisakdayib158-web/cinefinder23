/*
# Add embeddable flag to streaming_sources

1. Purpose
- Phase 4 direct-to-watch: marks sources whose URL plays the title directly
  in an embeddable player (e.g. Internet Archive items), letting the app open
  them in an in-app player instead of an external tab.

2. Modified Tables
- `streaming_sources`
  - `embeddable` (boolean, not null, default false) — true when source_url
    can be rendered inline in the app's player modal.

3. Security
- No policy changes; the new column is covered by the existing public SELECT.
*/

ALTER TABLE streaming_sources ADD COLUMN IF NOT EXISTS embeddable boolean NOT NULL DEFAULT false;
