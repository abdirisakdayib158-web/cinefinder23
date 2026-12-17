# Project memory

## Product intent & audience

- Movie/streaming catalog web app ("MovieBox") built on Vite + React.
- Pages include: home, movies catalog, TV catalog, search, and a details page for individual titles.
- Data comes from a separate Python backend; frontend consumes it via REST calls. Audience assumed to be general consumers browsing movie/TV titles.

## Brand personality & voice

- Not yet established; inferred to be a media-entertainment product, so a polished, content-first tone is likely appropriate.

## Visual design & UX direction

- Catalog-style layout with rows/sections of titles (movie list, TV list) and empty states when data is unavailable.
- Search page follows standard query → results pattern.
- No specific design system, colors, or typography chosen yet.

## Decisions, constraints & rationale

- API base URL is configured via `VITE_API_URL` env var (Vite convention); without it the app still renders but title rows stay empty — graceful degradation over hard failure.
- Data fetching is centralized in custom hooks (e.g., movie list, TV list, search hooks added under `src`-style hook modules) so pages stay lean and reusable.
- Title data shape includes at least the fields needed by catalog/detail pages; hooks were written against that existing type rather than introducing a new one.
- Empty-state fallback is used when the backend can't be reached, instead of error crashes in the UI.
- Build and TypeScript checks are used to verify fixes before considering preview healthy.

## Open questions & assumptions

- Assume `VITE_API_URL` will be provided in the deployment environment; confirm whether a default/dev fallback should exist.
- Backend API contract (endpoints, response shape, error handling) is inferred from existing call sites only; confirm with the Python backend source when available.
- No auth requirements identified yet — confirm whether the app will need user accounts or secure token storage.
- Design/branding direction still undefined; may need a design pass.