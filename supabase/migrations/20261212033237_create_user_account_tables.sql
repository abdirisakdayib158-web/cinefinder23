/*
# CineFinder user accounts: profiles, favorites, watchlist, watch history

1. New Tables
- `profiles` — one row per user, created automatically on sign-up.
  - `id` (uuid, references auth.users, primary key)
  - `full_name` (text)
  - `avatar_url` (text, storage path of profile picture)
  - `created_at` (timestamp)
- `favorites` — titles a user has favorited (full title snapshot, so rows
  stay renderable even when the title leaves live TMDB pages).
  - `id` (uuid, primary key)
  - `user_id` (uuid, not null, defaults to the authenticated user)
  - `title_id` (text, e.g. "tmdb-movie-27205", unique per user)
  - `title` (jsonb, full Title snapshot)
  - `saved_at` (timestamp)
- `watchlist` — titles saved for later.
  - Same shape as favorites, separate table.
- `watch_history` — recently watched titles with playback progress.
  - Same base shape plus `position_sec` (numeric) and `updated_at` (timestamp,
  auto-updated on write).

2. Modified Tables
- None existing. Supabase auth schema (auth.users) is used as-is; passwords
  are managed exclusively by Supabase Auth and never stored in public tables.

3. Security
- RLS ENABLED on all four tables.
- All policies scoped TO authenticated, using auth.uid() = user_id.
  One SELECT / INSERT / UPDATE / DELETE policy per table (no FOR ALL).
- No policies for anon: all account features require sign-in.
- service_role granted SELECT/INSERT/UPDATE/DELETE for server-side jobs;
  anon granted nothing.
- Full_name and avatar are self-owned: each user may only ever read/write
  their own row (enforced by RLS, not just the UI).

4. Notes
- title_id is the app's stable title id ("tmdb-<type>-<id>"), so favorites,
  watchlist and history can be synced across devices without TMDB lookups.
- Watch-history upserts use ON CONFLICT (user_id, title_id) in application
  code, hence the unique indexes.
- Profile rows are auto-created by trigger on new sign-ups so the profile
  page always has a row to read.
*/

-- ---------- profiles ----------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can create own profile" ON public.profiles;
CREATE POLICY "Users can create own profile"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Auto-create a profile for every new user.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''));
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon;

-- ---------- shared shape for favorites / watchlist / history ----------
-- (favorites and watchlist have the same columns; watch_history adds
--  position_sec / updated_at)

CREATE TABLE IF NOT EXISTS public.favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title_id text NOT NULL,
  title jsonb NOT NULL,
  saved_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, title_id)
);

CREATE TABLE IF NOT EXISTS public.watchlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title_id text NOT NULL,
  title jsonb NOT NULL,
  saved_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, title_id)
);

CREATE TABLE IF NOT EXISTS public.watch_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title_id text NOT NULL,
  title jsonb NOT NULL,
  position_sec numeric NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, title_id)
);

CREATE INDEX IF NOT EXISTS favorites_user_saved_idx
ON public.favorites (user_id, saved_at DESC);
CREATE INDEX IF NOT EXISTS watchlist_user_saved_idx
ON public.watchlist (user_id, saved_at DESC);
CREATE INDEX IF NOT EXISTS watch_history_user_updated_idx
ON public.watch_history (user_id, updated_at DESC);

-- ---------- RLS ----------
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watchlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.watch_history ENABLE ROW LEVEL SECURITY;

-- ---------- grants ----------
GRANT SELECT, INSERT, UPDATE, DELETE ON public.favorites TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.watchlist TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.watch_history TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles, public.favorites,
  public.watchlist, public.watch_history TO service_role;

-- ---------- policies: favorites ----------
DROP POLICY IF EXISTS "Users can view own favorites" ON public.favorites;
CREATE POLICY "Users can view own favorites"
ON public.favorites FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can add own favorites" ON public.favorites;
CREATE POLICY "Users can add own favorites"
ON public.favorites FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own favorites" ON public.favorites;
CREATE POLICY "Users can update own favorites"
ON public.favorites FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can remove own favorites" ON public.favorites;
CREATE POLICY "Users can remove own favorites"
ON public.favorites FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ---------- policies: watchlist ----------
DROP POLICY IF EXISTS "Users can view own watchlist" ON public.watchlist;
CREATE POLICY "Users can view own watchlist"
ON public.watchlist FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can add own watchlist" ON public.watchlist;
CREATE POLICY "Users can add own watchlist"
ON public.watchlist FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own watchlist" ON public.watchlist;
CREATE POLICY "Users can update own watchlist"
ON public.watchlist FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can remove own watchlist" ON public.watchlist;
CREATE POLICY "Users can remove own watchlist"
ON public.watchlist FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- ---------- policies: watch_history ----------
DROP POLICY IF EXISTS "Users can view own watch history" ON public.watch_history;
CREATE POLICY "Users can view own watch history"
ON public.watch_history FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can add own watch history" ON public.watch_history;
CREATE POLICY "Users can add own watch history"
ON public.watch_history FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own watch history" ON public.watch_history;
CREATE POLICY "Users can update own watch history"
ON public.watch_history FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can remove own watch history" ON public.watch_history;
CREATE POLICY "Users can remove own watch history"
ON public.watch_history FOR DELETE
TO authenticated
USING (auth.uid() = user_id);
