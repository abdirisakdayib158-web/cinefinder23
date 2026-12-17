import { EmptyState } from '@/components/states';
import { useAuth } from '@/data/auth';
import { useFavorites } from '@/data/account';
import { TitleGrid, AccountPrompt } from './AccountPages';

export function FavoritesPage() {
  const { userId, loading: authLoading } = useAuth();
  const { favorites, loading, remove } = useFavorites();

  return (
    <main className="mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
      <div className="animate-fade-in-up">
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Your Favorites
        </h1>
        <p className="mt-2 text-sm text-neutral-400 sm:text-base">
          {userId
            ? 'Titles you love — saved to your account and synced across devices.'
            : "Titles you've saved on this device. Log in to sync them everywhere."}
        </p>
      </div>

      <div className="mt-10">
        {authLoading || loading ? (
          <div className="flex flex-wrap gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] w-36 animate-pulse-soft rounded-xl bg-surface-overlay sm:w-44" />
            ))}
          </div>
        ) : favorites.length > 0 ? (
          <>
            <TitleGrid
              entries={favorites}
              onRemove={remove}
              removeLabel="from favorites"
            />
            {!userId && <AccountPrompt />}
          </>
        ) : (
          <EmptyState
            icon="film"
            title="No favorites yet"
            description="Tap the plus icon on any movie or show to save it here for quick access."
            action={{ label: 'Browse Movies', to: '/movies' }}
          />
        )}
      </div>
    </main>
  );
}
