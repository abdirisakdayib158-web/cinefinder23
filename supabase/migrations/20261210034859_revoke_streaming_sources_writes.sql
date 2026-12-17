/*
# Tighten streaming_sources privileges

1. Purpose
- The table already has RLS enabled and only a SELECT policy, so writes are
  blocked by policy. This migration also revokes the default INSERT / UPDATE /
  DELETE privileges from `anon` and `authenticated` at the privilege level,
  making the table read-only for browsers with defense in depth. The
  `service_role` used by the streaming-sources edge function keeps full access.

2. Security changes
- REVOKE INSERT, UPDATE, DELETE on `streaming_sources` from `anon` and
  `authenticated`. SELECT remains granted (public read catalog data).
*/

REVOKE INSERT, UPDATE, DELETE ON streaming_sources FROM anon, authenticated;
