import { Link } from 'react-router-dom';
import { Bookmark, Play, LogIn } from 'lucide-react';
import { MovieCard } from '@/components/MovieCard';
import { EmptyState } from '@/components/states';
import { useAuth } from '@/data/auth';
import { useWatchlist, useWatchHistory, type SavedTitleEntry } from '@/data/account';

export function TitleGrid({ entries, onRemove, removeLabel }: {
  entries: SavedTitleEntry[];
  onRemove: (id: string) => void;
  removeLabel: string;
}) {
  return (
    <div className="flex flex-wrap gap-6">
      {entries.map(({ title }) => (
        <div key={title.id} className="group/fav relative">
          <MovieCard title={title} />
          <button
            onClick={() => onRemove(title.id)}
            aria-label={`Remove ${title.title} ${removeLabel}`}
            className="absolute right-1.5 top-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-neutral-300 opacity-0 ring-1 ring-white/20 backdrop-blur transition-all hover:bg-accent hover:text-white [div:hover>&]:opacity-100"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

function SignedOutNotice({ feature }: { feature: string }) {
  return (
    <EmptyState
      icon="film"
      title={`Log in to use ${feature}`}
      description="Create a free account to save titles and sync them across all your devices."
      action={{ label: 'Log In', to: '/login' }}
    />
  );
}

function PageIntro({ title, subtitle, icon }: { title: string; subtitle: string; icon: React.ReactNode }) {
  return (
    <div className="animate-fade-in-up">
      <h1 className="flex items-center gap-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
        {icon}
        {title}
      </h1>
      <p className="mt-2 text-sm text-neutral-400 sm:text-base">{subtitle}</p>
    </div>
  );
}

export function WatchlistPage() {
  const { userId, loading: authLoading } = useAuth();
  const { items, loading, remove } = useWatchlist();

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <PageIntro
        title="My Watchlist"
        subtitle="Titles you've saved to watch later — synced to your account."
        icon={<Bookmark className="h-8 w-8 text-accent" />}
      />
      <div className="mt-10">
        {authLoading || loading ? (
          <div className="flex flex-wrap gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] w-36 animate-pulse-soft rounded-xl bg-surface-overlay sm:w-44" />
            ))}
          </div>
        ) : !userId ? (
          <SignedOutNotice feature="your watchlist" />
        ) : items.length > 0 ? (
          <TitleGrid entries={items} onRemove={remove} removeLabel="from watchlist" />
        ) : (
          <EmptyState
            icon="film"
            title="Your watchlist is empty"
            description="Use the bookmark button on any movie or show to save it here for later."
            action={{ label: 'Browse Movies', to: '/movies' }}
          />
        )}
      </div>
    </main>
  );
}

const fmtPos = (sec: number) => {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
};

export function ContinueWatchingPage() {
  const { userId, loading: authLoading } = useAuth();
  const { items, loading, remove } = useWatchHistory();

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <PageIntro
        title="Continue Watching"
        subtitle="Pick up where you left off — playback position is saved automatically."
        icon={<Play className="h-8 w-8 text-accent" />}
      />
      <div className="mt-10">
        {authLoading || loading ? (
          <div className="flex flex-wrap gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] w-36 animate-pulse-soft rounded-xl bg-surface-overlay sm:w-44" />
            ))}
          </div>
        ) : !userId ? (
          <SignedOutNotice feature="continue watching" />
        ) : items.length > 0 ? (
          <div className="flex flex-wrap gap-6">
            {items.map(({ title, positionSec }) => (
              <div key={title.id} className="group/hist relative">
                <MovieCard title={title} />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 rounded-b-xl bg-gradient-to-t from-black/90 to-transparent px-2 pb-2 pt-6">
                  <p className="text-[11px] font-medium text-white">
                    {positionSec && positionSec > 0 ? `Paused at ${fmtPos(positionSec)}` : 'Started'}
                  </p>
                  <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{
                        width: `${Math.min(100, ((positionSec ?? 0) / (60 * 120)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
                <button
                  onClick={() => remove(title.id)}
                  aria-label={`Remove ${title.title} from watch history`}
                  className="absolute right-1.5 top-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-neutral-300 opacity-0 ring-1 ring-white/20 backdrop-blur transition-all hover:bg-accent hover:text-white [div:hover>&]:opacity-100"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="film"
            title="Nothing watched yet"
            description="Titles you play will appear here with your progress, so you can resume anytime."
            action={{ label: 'Browse Movies', to: '/movies' }}
          />
        )}
      </div>
    </main>
  );
}

export function AccountPrompt() {
  const { userId } = useAuth();
  if (userId) return null;
  return (
    <div className="mt-16 rounded-2xl bg-surface-raised p-6 ring-1 ring-white/10">
      <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/15 ring-1 ring-accent/30">
          <LogIn className="h-5 w-5 text-accent" />
        </span>
        <div className="flex-1">
          <h3 className="font-display text-base font-semibold text-white">Sync across devices</h3>
          <p className="mt-1 text-sm text-neutral-400">
            Log in or create a free account to keep favorites, watchlist and playback progress
            everywhere.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/login"
            className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
          >
            Log In
          </Link>
          <Link
            to="/signup"
            className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-colors hover:bg-accent-soft"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </div>
  );
}
