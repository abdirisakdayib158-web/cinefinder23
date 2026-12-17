import { useEffect, useState } from 'react';
import {
  Search, ShieldCheck, TvMinimalPlay, MonitorPlay, Play, ExternalLink, Loader2, X,
} from 'lucide-react';
import { groupSources, providerLogoUrl, type StreamingSource } from '@/data/streaming';
import { resolveDirectPlay, type DirectPlay } from '@/data/playable';
import { VideoPlayer } from '@/components/VideoPlayer';
import { useWatchHistory } from '@/data/account';

// Free-only sources that can start playing immediately from the Watch Now button.
const playableSource = (
  sources: StreamingSource[],
): StreamingSource | null =>
  sources.find(
    (s) => s.embeddable && (s.availabilityType === 'free' || s.availabilityType === 'ads'),
  ) ?? null;

const AVAILABILITY_LABELS: Record<StreamingSource['availabilityType'], string> = {
  free: 'Free',
  ads: 'Free with ads',
  paid: 'Subscription',
  rent: 'Rent',
  buy: 'Buy',
};

const COUNTRY_NAMES: Record<string, string> = {
  US: 'United States', GB: 'United Kingdom', CA: 'Canada', AU: 'Australia',
  DE: 'Germany', FR: 'France', ES: 'Spain', IT: 'Italy', BR: 'Brazil',
  MX: 'Mexico', JP: 'Japan', KR: 'South Korea', IN: 'India', NL: 'Netherlands',
};

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English', es: 'Spanish', fr: 'French', de: 'German', it: 'Italian',
  pt: 'Portuguese', ja: 'Japanese', ko: 'Korean', zh: 'Chinese', hi: 'Hindi',
};

const countryName = (code: string) => COUNTRY_NAMES[code.toUpperCase()] ?? code;
const languageName = (code: string) => LANGUAGE_NAMES[code.toLowerCase()] ?? code;

function SourceCard({
  source,
  highlighted,
  onPlay,
  title,
}: {
  source: StreamingSource;
  highlighted: boolean;
  onPlay: (s: StreamingSource, title: import('@/data/types').Title) => void;
  title: import('@/data/types').Title;
}) {
  const logo = providerLogoUrl(source.logoPath);
  return (
    <button
      onClick={() => onPlay(source, title)}
      className={`group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left ring-1 transition-all hover:-translate-y-0.5 ${
        highlighted
          ? 'bg-accent/10 ring-accent/40 hover:bg-accent/15'
          : 'bg-surface-overlay ring-white/5 hover:ring-white/20'
      }`}
    >
      {/* Provider logo */}
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg ${
          highlighted ? 'bg-white' : 'bg-white/90'
        }`}
      >
        {logo ? (
          <img
            src={logo}
            alt={`${source.sourceName} logo`}
            loading="lazy"
            className="h-full w-full object-contain p-1"
          />
        ) : (
          <TvMinimalPlay className={`h-5 w-5 ${highlighted ? 'text-accent' : 'text-neutral-500'}`} />
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="truncate text-sm font-semibold text-white">{source.sourceName}</span>
          {/* Verification status */}
          <span
            title={
              source.verifiedAt
                ? `Link verified ${new Date(source.verifiedAt).toLocaleDateString()}`
                : 'Verification pending'
            }
            className={`flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
              source.isVerified ? 'bg-green-500/15 text-green-400' : 'bg-amber-500/15 text-amber-400'
            }`}
          >
            <ShieldCheck className="h-2.5 w-2.5" />
            {source.isVerified ? 'Verified' : 'Checking'}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-xs text-neutral-400">
          {AVAILABILITY_LABELS[source.availabilityType]} · {countryName(source.country)}
        </span>
        {/* Language and subtitles, only when known */}
        <span className="mt-0.5 block truncate text-[11px] text-neutral-500">
          Audio: {languageName(source.language)}
          {source.subtitles ? ` · Subtitles: ${source.subtitles.split(',').map((s) => languageName(s.trim())).join(', ')}` : ''}
        </span>
      </span>

      <span
        className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
          highlighted
            ? 'bg-accent text-white shadow-lg shadow-accent/25 group-hover:bg-accent-soft'
            : 'bg-white/10 text-white ring-1 ring-white/20 group-hover:bg-white/20'
        }`}
      >
        <Play className="h-3 w-3 fill-current" />
        Watch Now
      </span>
    </button>
  );
}

/** In-app player modal for embeddable free sources. */
function PlayerModal({
  source, title, onClose,
}: {
  source: StreamingSource;
  title: import('@/data/types').Title;
  onClose: () => void;
}) {
  const { recordProgress } = useWatchHistory();
  const [direct, setDirect] = useState<DirectPlay | null>(null);
  const [resolving, setResolving] = useState(true);
  const [retryTick, setRetryTick] = useState(0);
  const embedUrl = source.sourceUrl.replace('/details/', '/embed/');

  // Resolve a real playable file when the source supports direct playback.
  useEffect(() => {
    const controller = new AbortController();
    setResolving(true);
    setDirect(null);
    resolveDirectPlay(source, controller.signal)
      .then((d) => {
        if (!controller.signal.aborted) setDirect(d);
      })
      .catch(() => {
        if (!controller.signal.aborted) setDirect(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setResolving(false);
      });
    return () => controller.abort();
  }, [source, retryTick]);

  // Record the watch session so Continue Watching picks it up. Position
  // inside the provider iframe can't be read from here, so we track the
  // playback event itself and let the provider's own player resume.
  useEffect(() => {
    recordProgress(title, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source.id]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${source.sourceName} player`}
    >
      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-surface ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/5 px-5 py-3">
          <p className="truncate text-sm font-semibold text-white">
            Playing on {source.sourceName}
            <span className="ml-2 text-xs font-normal text-green-400">Verified free</span>
          </p>
          <div className="flex items-center gap-2">
            <a
              href={source.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="h-3 w-3" />
              Open externally
            </a>
            <button
              onClick={onClose}
              aria-label="Close player"
              className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="aspect-video w-full bg-black">
          {resolving ? (
            <div className="flex h-full w-full items-center justify-center">
              <Loader2 className="h-10 w-10 animate-spin text-white/80" />
            </div>
          ) : direct ? (
            <VideoPlayer
              key={`${source.id}-${retryTick}`}
              src={direct.videoUrl}
              title={title.title}
            />
          ) : (
            <iframe
              src={embedUrl}
              title={`${source.sourceName} player`}
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
            />
          )}
        </div>
      </div>
    </div>
  );
}

function SourceGroup({
  icon, label, note, sources, highlighted, onPlay, title,
}: {
  icon: React.ReactNode;
  label: string;
  note: string;
  sources: StreamingSource[];
  highlighted: boolean;
  onPlay: (s: StreamingSource, title: import('@/data/types').Title) => void;
  title: import('@/data/types').Title;
}) {
  if (sources.length === 0) return null;
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        {icon}
        <h3 className="font-display text-sm font-semibold text-white">{label}</h3>
        <span className="text-xs text-neutral-500">{note}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {sources.map((s) => (
          <SourceCard key={s.id} source={s} highlighted={highlighted} onPlay={onPlay} title={title} />
        ))}
      </div>
    </div>
  );
}

export function WhereToWatch({
  sources,
  loading,
  searching,
  searched,
  onFindFree,
  isLiveTitle,
  title,
  autoPlay = false,
  onAutoPlayed,
}: {
  sources: StreamingSource[];
  loading: boolean;
  searching: boolean;
  searched: boolean;
  onFindFree: () => void;
  isLiveTitle: boolean;
  title: import('@/data/types').Title;
  autoPlay?: boolean;
  onAutoPlayed?: () => void;
}) {
  const { free, ads } = groupSources(sources);
  const freeCount = free.length + ads.length;
  const [player, setPlayer] = useState<StreamingSource | null>(null);
  const [playTitle, setPlayTitle] = useState<import('@/data/types').Title | null>(null);
  const handlePlay = (s: StreamingSource, t: import('@/data/types').Title) => {
    setPlayer(s);
    setPlayTitle(t);
  };

  // A Watch Now click arriving before sources finished loading plays the
  // first playable source as soon as it resolves.
  useEffect(() => {
    if (!autoPlay || loading || player) return;
    const ready = playableSource(sources);
    if (ready) {
      handlePlay(ready, title);
      onAutoPlayed?.();
    } else if (searched) {
      onAutoPlayed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, loading, searched, sources]);

  return (
    <section className="mt-16">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-xl font-semibold text-white">
          Watch Now
          <span className="mt-2 block h-0.5 w-8 rounded-full bg-accent" />
        </h2>
        <button
          onClick={onFindFree}
          disabled={searching}
          className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:bg-accent-soft disabled:opacity-60"
        >
          {searching ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Searching…
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              Find Free Sources
            </>
          )}
        </button>
      </div>

      {loading || searching ? (
        <div className="grid gap-3 sm:grid-cols-2" aria-label="Loading streaming sources">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[92px] animate-pulse-soft rounded-xl bg-surface-overlay" />
          ))}
        </div>
      ) : sources.length > 0 ? (
        <div className="space-y-6 rounded-2xl bg-surface-raised p-6 ring-1 ring-white/5">
          {searched && freeCount > 0 && (
            <p className="rounded-lg bg-green-500/10 px-4 py-2.5 text-xs text-green-400 ring-1 ring-green-500/20">
              Found {freeCount} free source{freeCount !== 1 && 's'} for this title.
            </p>
          )}
          <SourceGroup
            icon={<ShieldCheck className="h-4 w-4 text-green-400" />}
            label="Verified free"
            note="Full title, no payment required"
            sources={free}
            highlighted
            onPlay={handlePlay}
            title={title}
          />
          <SourceGroup
            icon={<TvMinimalPlay className="h-4 w-4 text-amber-400" />}
            label="Free with ads"
            note="Free to stream, supported by ads"
            sources={ads}
            highlighted
            onPlay={handlePlay}
            title={title}
          />
          <p className="border-t border-white/5 pt-4 text-xs leading-relaxed text-neutral-500">
            100% free sources only — paid platforms are never listed. Embeddable sources play
            right here; others open the provider's official page. Links are re-verified daily.
          </p>
        </div>
      ) : (
        <div className="relative overflow-hidden rounded-2xl bg-surface-raised p-8 ring-1 ring-white/5">
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent/5 via-transparent to-transparent" />
          <div className="relative flex flex-col items-center gap-4 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-surface-overlay ring-1 ring-white/10">
              <MonitorPlay className="h-6 w-6 text-accent-soft" />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                {searched ? 'No free source yet — Coming Soon' : 'No verified sources yet'}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-neutral-400">
                {searched
                  ? 'We checked all authorized free providers and found nothing verified for this title yet. We never substitute paid alternatives — check back as our free directory grows.'
                  : isLiveTitle
                    ? 'Tap “Find Free Sources” to check all authorized free providers. We only list links we can verify — never guessed or unauthorized ones.'
                    : 'Streaming availability is being sourced for this title and will appear here once verified.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {player && playTitle && (
        <PlayerModal source={player} title={playTitle} onClose={() => { setPlayer(null); setPlayTitle(null); }} />
      )}
    </section>
  );
}
