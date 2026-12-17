import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

// Only these TMDB endpoints may be requested through this proxy.
const ALLOWED_PATHS = new Set([
  "trending/movie/week",
  "trending/tv/week",
  "movie/popular",
  "tv/popular",
  "movie/top_rated",
  "tv/top_rated",
  "movie/now_playing",
  "movie/upcoming",
  "movie/latest",
  "tv/latest",
  "discover/movie",
  "discover/tv",
  "search/multi",
  "search/movie",
  "search/tv",
]);

// Detail endpoints like /movie/{id} or /tv/{id}/credits are validated separately.
const NUMERIC_ID = /^\d+$/;

function isAllowedPath(path: string): boolean {
  if (ALLOWED_PATHS.has(path)) return true;
  const parts = path.split("/");
  if (parts.length === 2 && (parts[0] === "movie" || parts[0] === "tv")) {
    return NUMERIC_ID.test(parts[1]);
  }
  if (
    parts.length === 3 &&
    (parts[0] === "movie" || parts[0] === "tv") &&
    NUMERIC_ID.test(parts[1]) &&
    (parts[2] === "credits" || parts[2] === "videos" || parts[2] === "similar" || parts[2] === "recommendations")
  ) {
    return true;
  }
  return false;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "GET") {
      return new Response(
        JSON.stringify({ error: "Method not allowed" }),
        { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const apiKey = Deno.env.get("TMDB_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "TMDB API key is not configured" }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const url = new URL(req.url);
    const path = url.searchParams.get("path") ?? "";
    if (!path || !isAllowedPath(path)) {
      return new Response(
        JSON.stringify({ error: "Unknown TMDB path" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Forward only a small allowlist of query params to TMDB.
    const tmdbUrl = new URL(`https://api.themoviedb.org/3/${path}`);
    const forwarded = ["query", "page", "with_genres", "primary_release_year", "first_air_date_year", "sort_by", "vote_average.gte", "region", "language", "append_to_response"];
    for (const key of forwarded) {
      const value = url.searchParams.get(key);
      if (value !== null) tmdbUrl.searchParams.set(key, value);
    }
    tmdbUrl.searchParams.set("api_key", apiKey);

    const tmdbRes = await fetch(tmdbUrl.toString(), {
      headers: { accept: "application/json" },
    });

    if (!tmdbRes.ok) {
      return new Response(
        JSON.stringify({ error: `TMDB request failed (${tmdbRes.status})` }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(await tmdbRes.text(), {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/json",
        // Cache successful reads for 10 minutes at the edge.
        "Cache-Control": "public, max-age=600, s-maxage=600",
      },
    });
  } catch (_err) {
    return new Response(
      JSON.stringify({ error: "Unexpected server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
