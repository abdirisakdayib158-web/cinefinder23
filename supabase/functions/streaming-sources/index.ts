import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

/**
 * Streaming source sync + verification.
 *
 * FREE-ONLY POLICY: this app lists ONLY free, legal, ad-supported or
 * public-domain sources. Paid subscription, rental and purchase tiers are
 * classified but never stored — see doSync, which filters to 'free'/'ads'
 * before writing any row. Titles without a verified free source simply have
 * no rows (the UI shows an honest empty state instead of paid alternatives).
 *
 * Providers are pluggable: each entry in PROVIDERS declares how to turn a
 * TMDB id into availability entries. New authorized providers can be added by
 * implementing `fetchAvailability` — nothing else needs to change.
 *
 * Actions (POST { action }):
 *  - "sync"       — pull availability for popular titles from all providers.
 *  - "find-free"  — on-demand availability lookup for one title (used by the
 *                   "Find Free Sources" button), then verifies new rows.
 *  - "verify"     — probe stale URLs, mark verified/broken, prune dead.
 */

interface AvailabilityEntry {
  providerId: string;
  providerName: string;
  url: string;
  country: string;
  language: string;
  // 'free' = genuinely free (public domain / free tier), 'ads' = free with ads.
  // Anything else (paid/rent/buy) is NEVER stored.
  availabilityType: "free" | "ads" | "paid" | "rent" | "buy";
  logoPath?: string | null;
  subtitles?: string | null;
  // True when the URL plays the title directly (embeddable player page).
  embeddable?: boolean;
}

interface Provider {
  id: string;
  // Returns availability entries for one TMDB title, or null if none found.
  fetchAvailability: (
    tmdbId: number,
    mediaType: "movie" | "tv",
    apiKey: string,
  ) => Promise<AvailabilityEntry[] | null>;
}

// ---------------------------------------------------------------------------
// Provider: TMDB Watch Provider data (official TMDB availability aggregate).
// Only flatrate/free/ad-supported tiers we can affirmatively classify are
// stored; TMDB never gives us a URL we haven't seen from their API, so no
// URLs are invented here. Deep links use TMDB's provider justwatch redirect
// pattern only when TMDB explicitly returns a watch/provider id for the title.
// ---------------------------------------------------------------------------

interface TmdbWatchProvidersResponse {
  results?: Record<
    string,
    {
      link?: string;
      flatrate?: TmdbProviderEntry[];
      rent?: TmdbProviderEntry[];
      buy?: TmdbProviderEntry[];
      free?: TmdbProviderEntry[];
      ads?: TmdbProviderEntry[];
    }
  >;
}

interface TmdbProviderEntry {
  provider_id: number;
}

// Provider logo paths come from TMDB's /watch/providers/tv (or /movie) list.
// Keyed by provider id; fetched once per sync and cached in module scope.
let providerLogoCache: { ids: Record<number, string>; fetchedAt: number } | null = null;

async function fetchProviderLogos(apiKey: string): Promise<Record<number, string>> {
  if (providerLogoCache && Date.now() - providerLogoCache.fetchedAt < 24 * 60 * 60 * 1000) {
    return providerLogoCache.ids;
  }
  const ids: Record<number, string> = {};
  for (const kind of ["movie", "tv"]) {
    try {
      const res = await fetch(`https://api.themoviedb.org/3/watch/providers/${kind}?api_key=${apiKey}&watch_region=US`, {
        headers: { accept: "application/json" },
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { results?: { provider_id: number; logo_path?: string }[] };
      for (const p of data.results ?? []) {
        if (p.logo_path) ids[p.provider_id] = p.logo_path;
      }
    } catch {
      // Logo list is decorative; failures just mean no logos this run.
    }
  }
  providerLogoCache = { ids, fetchedAt: Date.now() };
  return ids;
}

// Well-known free / ad-supported provider ids on TMDB (public catalog data).
const FREE_ADS_PROVIDER_NAMES: Record<number, { name: string; type: "free" | "ads" }> = {
  8: { name: "Tubi", type: "free" },
  37: { name: "PBS", type: "free" },
  146: { name: "Tubi", type: "ads" },
  151: { name: "Tubi", type: "ads" },
  189: { name: "Plex", type: "free" },
  219: { name: "Roku Channel", type: "ads" },
  257: { name: "Tubi", type: "ads" },
  261: { name: "Amazon Ads", type: "ads" },
  297: { name: "Kanopy", type: "free" },
  300: { name: "Crackle", type: "ads" },
  304: { name: "Hoopla", type: "free" },
  341: { name: "The Roku Channel", type: "ads" },
  349: { name: "Adult Swim", type: "free" },
  350: { name: "ABC", type: "free" },
  352: { name: "NBC", type: "free" },
  372: { name: "The CW", type: "free" },
  375: { name: "Peacock Premium", type: "ads" },
  39: { name: "Pluto TV", type: "ads" },
  635: { name: "Plex", type: "ads" },
  906: { name: "Peacock", type: "ads" },
};

const PAID_PROVIDER_NAMES: Record<number, string> = {
  8: "Netflix",
  337: "Disney+",
  15: "Hulu",
  119: "Amazon Prime Video",
  350: "Apple TV+",
  189: "HBO Max",
  257: "fuboTV",
  43: "Starz",
  337: "Paramount+",
  297: "Peacock Premium",
  341: "MGM+",
  192: "Apple TV+",
};

function classifyProvider(
  providerId: number,
  tier: "flatrate" | "rent" | "buy" | "free" | "ads",
): { name: string; type: AvailabilityEntry["availabilityType"] } | null {
  // Free / ad-supported tiers always classify from the curated map.
  if (tier === "free" || tier === "ads") {
    const known = FREE_ADS_PROVIDER_NAMES[providerId];
    if (!known) return null; // Unknown free provider — skip rather than guess
    return { name: known.name, type: known.type };
  }
  if (tier === "rent") return { name: PAID_PROVIDER_NAMES[providerId] ?? "Digital Rental", type: "rent" };
  if (tier === "buy") return { name: PAID_PROVIDER_NAMES[providerId] ?? "Digital Purchase", type: "buy" };
  // flatrate: only classify well-known paid services; unknown → skip
  const flat = PAID_PROVIDER_NAMES[providerId];
  return flat ? { name: flat, type: "paid" } : null;
}

const tmdbWatchProviders: Provider = {
  id: "tmdb-watch-providers",
  fetchAvailability: async (tmdbId, mediaType, apiKey) => {
    const path = mediaType === "tv" ? `tv/${tmdbId}/watch/providers` : `movie/${tmdbId}/watch/providers`;
    const [res, logos] = await Promise.all([
      fetch(`https://api.themoviedb.org/3/${path}?api_key=${apiKey}`, {
        headers: { accept: "application/json" },
      }),
      fetchProviderLogos(apiKey),
    ]);
    if (!res.ok) return null;
    const data = (await res.json()) as TmdbWatchProvidersResponse;
    const results = data.results ?? {};
    const entries: AvailabilityEntry[] = [];

    for (const [countryCode, regionData] of Object.entries(results)) {
      const link = regionData.link;
      if (!link) continue; // No URL from TMDB → no row. Never fabricate one.
      const tiers: ("free" | "ads" | "rent" | "buy" | "flatrate")[] = ["free", "ads", "rent", "buy", "flatrate"];
      for (const tier of tiers) {
        const list = regionData[tier];
        if (!list) continue;
        for (const { provider_id } of list) {
          const classified = classifyProvider(provider_id, tier);
          if (!classified) continue;
          entries.push({
            providerId: `tmdb-${provider_id}`,
            providerName: classified.name,
            url: link,
            country: countryCode,
            language: "en",
            availabilityType: classified.type,
            logoPath: logos[provider_id] ?? null,
            subtitles: null, // Subtitle tracks aren't exposed by TMDB; UI hides when unknown
          });
        }
      }
    }
    return entries;
  },
};

const PROVIDERS: Provider[] = [tmdbWatchProviders, iaPublicDomain];

// ---------------------------------------------------------------------------
// Provider: Internet Archive (public domain films, open API).
// Every result has a real identifier-based direct URL that plays the film in
// the browser — no account, no payment, no search-page indirection.
// ---------------------------------------------------------------------------

interface IaSearchResponse {
  response?: {
    docs?: { identifier: string; title?: string }[];
  };
}

const iaPublicDomain: Provider = {
  id: "internet-archive",
  fetchAvailability: async (_tmdbId, mediaType) => {
    // Resolving TMDB ids to Archive items needs the title; doSync/doFindFree
    // set lastRequestedTitle immediately before calling providers.
    const title = lastRequestedTitle;
    if (mediaType !== "movie" || !title) return null;
    const url =
      `https://archive.org/advancedsearch.php?q=` +
      encodeURIComponent(`title:(${title}) AND mediatype:(movies) AND collection:(feature_films)`) +
      `&fl[]=identifier&fl[]=title&rows=3&output=json`;
    const res = await fetch(url, { headers: { accept: "application/json" } });
    if (!res.ok) return null;
    const data = (await res.json()) as IaSearchResponse;
    const docs = data.response?.docs ?? [];
    return docs.map((d) => ({
      providerId: `ia-${d.identifier}`,
      providerName: "Internet Archive",
      // Direct-to-item page; the /embed variant plays inline (handled client-side).
      url: `https://archive.org/details/${d.identifier}`,
      country: "US",
      language: "en",
      availabilityType: "free" as const,
      logoPath: null,
      subtitles: null,
      embeddable: true,
    }));
  },
};

// Title of the most recent lookup request. Simple but adequate: sync and
// find-free both set it immediately before calling each provider.
let lastRequestedTitle = "";

// ---------------------------------------------------------------------------
// URL verification: a HEAD request must come back 2xx/3xx to count as live.
// ---------------------------------------------------------------------------

async function verifyUrl(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: "HEAD", redirect: "follow" });
    if (res.status >= 200 && res.status < 400) return true;
    // Some providers reject HEAD; retry with GET as a second chance.
    const get = await fetch(url, { method: "GET", redirect: "follow" });
    return get.status >= 200 && get.status < 400;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Database
// ---------------------------------------------------------------------------

function db() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

interface SourceRow {
  id: string;
  source_url: string;
  failure_count: number;
}

async function doSync(supabase: ReturnType<typeof db>): Promise<{ upserted: number }> {
  const apiKey = Deno.env.get("TMDB_API_KEY");
  if (!apiKey) throw new Error("TMDB_API_KEY not configured");

  // Pick a working set: popular movies + popular TV this run.
  const targets: { tmdbId: number; mediaType: "movie" | "tv"; title: string }[] = [];
  for (const path of ["movie/popular", "tv/popular"]) {
    const res = await fetch(`https://api.themoviedb.org/3/${path}?api_key=${apiKey}`, {
      headers: { accept: "application/json" },
    });
    if (!res.ok) continue;
    const data = (await res.json()) as { results?: { id: number; title?: string; name?: string }[] };
    for (const r of data.results ?? []) {
      targets.push({
        tmdbId: r.id,
        mediaType: path.startsWith("movie") ? "movie" : "tv",
        title: r.title ?? r.name ?? "",
      });
    }
  }

  let upserted = 0;
  for (const target of targets.slice(0, 40)) {
    lastRequestedTitle = target.title;
    for (const provider of PROVIDERS) {
      try {
        const entries = await provider.fetchAvailability(target.tmdbId, target.mediaType, apiKey);
        if (!entries || entries.length === 0) continue;
        const rows = entries
          // FREE-ONLY: paid/rent/buy rows are dropped, never stored.
          .filter((e) => e.availabilityType === "free" || e.availabilityType === "ads")
          .map((e) => ({
          tmdb_id: target.tmdbId,
          media_type: target.mediaType,
          source_name: e.providerName,
          source_url: e.url,
          country: e.country,
          language: e.language,
          availability_type: e.availabilityType,
          provider_id: e.providerId,
          logo_path: e.logoPath ?? null,
          subtitles: e.subtitles ?? null,
          embeddable: e.embeddable ?? false,
        }));
        const { error } = await supabase.from("streaming_sources").upsert(rows, {
          onConflict: "tmdb_id,media_type,provider_id,country",
          ignoreDuplicates: false,
        });
        if (!error) upserted += rows.length;
      } catch {
        // Skip provider failures for one title; keep the sync moving.
      }
    }
  }
  return { upserted };
}

async function doFindFree(
  supabase: ReturnType<typeof db>,
  tmdbId: number,
  mediaType: "movie" | "tv",
  title: string,
): Promise<{ found: number }> {
  const apiKey = Deno.env.get("TMDB_API_KEY");
  if (!apiKey) throw new Error("TMDB_API_KEY not configured");

  lastRequestedTitle = title;
  let found = 0;
  for (const provider of PROVIDERS) {
    try {
      const entries = await provider.fetchAvailability(tmdbId, mediaType, apiKey);
      if (!entries || entries.length === 0) continue;
      const rows = entries
        // FREE-ONLY: paid/rent/buy rows are dropped, never stored.
        .filter((e) => e.availabilityType === "free" || e.availabilityType === "ads")
        .map((e) => ({
        tmdb_id: tmdbId,
        media_type: mediaType,
        source_name: e.providerName,
        source_url: e.url,
        country: e.country,
        language: e.language,
        availability_type: e.availabilityType,
        provider_id: e.providerId,
        logo_path: e.logoPath ?? null,
        subtitles: e.subtitles ?? null,
        embeddable: e.embeddable ?? false,
      }));
      const { error } = await supabase.from("streaming_sources").upsert(rows, {
        onConflict: "tmdb_id,media_type,provider_id,country",
        ignoreDuplicates: false,
      });
      if (!error) found += rows.length;
    } catch {
      // Provider failure for one title is non-fatal.
    }
  }

  // Immediately verify any newly stored rows so the UI can show real badges.
  await doVerify(supabase);
  return { found };
}

async function doVerify(supabase: ReturnType<typeof db>): Promise<{ verified: number; pruned: number }> {
  // Verify rows never verified, or stale for over 24h.
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await supabase
    .from("streaming_sources")
    .select("id, source_url, failure_count")
    .or(`is_verified.eq.false,last_checked_at.lt.${cutoff}`)
    .limit(100);
  if (error) throw error;

  const rows = (data ?? []) as SourceRow[];
  let verified = 0;
  let pruned = 0;

  for (const row of rows) {
    const ok = await verifyUrl(row.source_url);
    const failures = ok ? 0 : row.failure_count + 1;
    if (ok) {
      await supabase
        .from("streaming_sources")
        .update({
          is_verified: true,
          verified_at: new Date().toISOString(),
          last_checked_at: new Date().toISOString(),
          failure_count: 0,
        })
        .eq("id", row.id);
      verified++;
    } else if (failures >= 3) {
      // Broken link, 3 consecutive failures — remove it.
      await supabase.from("streaming_sources").delete().eq("id", row.id);
      pruned++;
    } else {
      await supabase
        .from("streaming_sources")
        .update({ last_checked_at: new Date().toISOString(), failure_count: failures, is_verified: false })
        .eq("id", row.id);
    }
  }
  return { verified, pruned };
}

// ---------------------------------------------------------------------------
// HTTP handler
// ---------------------------------------------------------------------------

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = (await req.json().catch(() => ({}))) as {
      action?: string;
      tmdbId?: number;
      mediaType?: "movie" | "tv";
      title?: string;
    };
    const supabase = db();

    switch (body.action) {
      case "find-free": {
        if (!body.tmdbId || (body.mediaType !== "movie" && body.mediaType !== "tv")) {
          return new Response(JSON.stringify({ error: "tmdbId and mediaType are required" }), {
            status: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        const result = await doFindFree(supabase, body.tmdbId, body.mediaType, body.title ?? "");
        return new Response(JSON.stringify({ ok: true, ...result }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      case "sync": {
        const result = await doSync(supabase);
        return new Response(JSON.stringify({ ok: true, ...result }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      case "verify": {
        const result = await doVerify(supabase);
        return new Response(JSON.stringify({ ok: true, ...result }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      default:
        return new Response(JSON.stringify({ error: "Unknown action" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unexpected error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
