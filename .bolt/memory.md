# Project memory

## Product intent & audience

- Movie/streaming catalog web app ("MovieBox") built on Vite + React.
- Pages: home, movies catalog, TV catalog, search, details page.
- Backend: Supabase (auth, favorites, watchlists, streaming links) plus a separate Python REST API for title data. Audience: general consumers browsing movie/TV titles.

## Brand personality & voice

- Not yet established; media-entertainment product, so a polished, content-first tone is likely.

## Visual design & UX direction

- Catalog-style layout: rows/sections of titles, search results, details pages.
- Graceful empty states when data is unavailable instead of error crashes.
- No specific design system, colors, or typography chosen yet.

## Decisions, constraints & rationale

- Supabase client is centralized in one shared module; auth (`auth.tsx`), streaming (`streaming.ts`), and TMDB (`tmdb.ts`) all import it.
- Environment provides `SUPABASE_URL`/`SUPABASE_ANON_KEY` without the `VITE_` prefix; Vite config maps these to `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` so browser code can read them. Missing config is non-fatal: a client with placeholder credentials is used so the app never crashes on startup.
- Fallback behavior when unconfigured: empty lists and local (on-device) favorites; app renders normally.
- Title-data API base URL configured via `VITE_API_URL`; TMDB proxy URL construction is made safe when unconfigured.
- Data fetching centralized in custom hooks (movie list, TV list, search) so pages stay lean; hooks reuse the existing title type.
- TypeScript build/checks used to verify fixes before considering preview healthy.
- Auth via Supabase exists; secure credential handling happens through env-injected config, never hardcoded.

## Open questions & assumptions

- Confirm whether `VITE_API_URL` needs a dev fallback; assume it's provided in deployment.
- Backend API contract (endpoints, shapes, errors) inferred from call sites; confirm against the Python backend source.
- Supabase env mapping works in this environment; confirm it holds in other deployment targets.
- Design/branding direction still undefined; may need a design pass.