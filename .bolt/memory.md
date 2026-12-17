# Project memory

## Product intent & audience

- Movie/streaming web app named **CineFinder** (earlier referred to as MovieBox) built on Vite + React; general consumers browsing/watching movie & TV titles.
- Pages: home, movies catalog, TV catalog, search, details page.
- Backend: Supabase (auth, favorites, watchlists, streaming links) plus a separate Python REST API (`api.py`) for title data.
- Latest goal: direct in-app movie streaming (no external-site redirects) using only existing, legally authorized sources.

## Brand personality & voice

- Polished, content-first media-entertainment tone; not formally established.

## Visual design & UX direction

- Catalog layout: title rows/sections, search results, details pages; graceful empty states instead of error crashes.
- Details page action row includes Share, Trailer, and now a prominent "Watch Now" button.
- In-app player UI: touch-friendly, responsive (phone/tablet/desktop), custom controls (play/pause, volume/mute, seek bar with time display, fullscreen toggle), loading spinner, friendly "Playback unavailable" error with a Try again button. Direct playback renders in an HTML5 `<video>` player; fallback to existing iframe embed otherwise.

## Decisions, constraints & rationale

- **Strict preservation mandate from user:** no modifying/deleting/restructuring existing files, components, designs, `api.py`, integrations, env vars, or configs; no new external APIs; no unnecessary deps; only additive changes.
- Supabase client centralized in one shared module; env lacks `VITE_` prefix, so Vite config maps to `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`; missing config is non-fatal (placeholder client, local favorites fallback). Never hardcode credentials.
- Title-data API base URL via `VITE_API_URL`; TMDB proxy URL construction safe when unconfigured.
- Data fetching centralized in custom hooks; TypeScript build checks used to verify changes.
- **Streaming implementation (additive only):** new HTML5 player component; a resolver queries the Internet Archive's public metadata API to find a real MP4 for `embeddable` verified free sources (only source with genuinely playable files). No URLs invented; fallback preserves existing iframe embed and honest "unavailable" states. Most studio titles remain non-direct-playable by design.
- Watch Now button triggers autoplay when a playable source resolves (even before the full source list loads), otherwise scrolls to the existing Watch Now section and can trigger the existing "Find Free Sources" check.
- Auth via Supabase; secure credential handling through env-injected config only.

## Open questions & assumptions

- Confirm whether `VITE_API_URL` needs a dev fallback; assume it's provided in deployment.
- Python backend API contract (endpoints, shapes, errors) inferred from call sites; confirm against source.
- Supabase env mapping assumed to hold across other deployment targets.
- Design/branding direction still undefined; may need a design pass.
- Whether additional legally playable sources could be added later without violating the no-new-APIs constraint.