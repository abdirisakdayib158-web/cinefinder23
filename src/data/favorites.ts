import type { Title } from './types';

/**
 * Favorites persist on this device (localStorage) and store full title
 * snapshots, so a favorite stays viewable even when it falls out of the
 * live TMDB pages the user originally found it on. Phase 3 target: move
 * to a Supabase `favorites` table keyed by signed-in user.
 */

const KEY = 'cinefinder-favorites-v2';

interface FavoriteRecord {
  savedAt: number;
  title: Title;
}

export function getFavorites(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      // Migrate Phase 1 single-id list if present
      const legacy = localStorage.getItem('cinefinder-favorites');
      return legacy ? (JSON.parse(legacy) as string[]) : [];
    }
    return (JSON.parse(raw) as FavoriteRecord[]).map((r) => r.title.id);
  } catch {
    return [];
  }
}

export function getFavoriteTitles(): Title[] {
  return readRecords()
    .sort((a, b) => b.savedAt - a.savedAt)
    .map((r) => r.title);
}

export function addFavorite(title: Title) {
  const records = readRecords();
  if (records.some((r) => r.title.id === title.id)) return;
  records.push({ savedAt: Date.now(), title });
  localStorage.setItem(KEY, JSON.stringify(records));
}

export function removeFavorite(id: string) {
  const records = readRecords().filter((r) => r.title.id !== id);
  localStorage.setItem(KEY, JSON.stringify(records));
}

function readRecords(): FavoriteRecord[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as FavoriteRecord[]) : [];
  } catch {
    return [];
  }
}

export function toggleFavorite(title: Title): boolean {
  const ids = getFavorites();
  if (ids.includes(title.id)) {
    removeFavorite(title.id);
    return false;
  }
  addFavorite(title);
  return true;
}
