/**
 * Shared Supabase client for the browser.
 *
 * Bolt injects SUPABASE_URL / SUPABASE_ANON_KEY (without the VITE_ prefix),
 * which Vite does not expose to client code by default. vite.config.ts re-maps
 * them to the VITE_ names; this module reads the full dotted expressions so
 * those replacements apply. If the values are missing (fresh clone before the
 * environment is wired), a placeholder client is created so the app still
 * renders — network calls fail harmlessly and surfaces show empty states.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL ?? '';
export const SUPABASE_ANON_KEY: string = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';

export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase: SupabaseClient = createClient(
  SUPABASE_URL || 'https://placeholder.supabase.co',
  SUPABASE_ANON_KEY || 'placeholder-anon-key',
);
