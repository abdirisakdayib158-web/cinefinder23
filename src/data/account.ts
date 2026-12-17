import { useCallback, useEffect, useRef, useState } from 'react';
import type { Title } from './types';
import { supabase } from './supabaseClient';
import { useAuth } from './auth';
import {
  getFavoriteTitles as getLocalFavorites,
  addFavorite as addLocalFavorite,
  removeFavorite as removeLocalFavorite,
} from './favorites';

/**
 * Account-synced favorites, watchlist and watch history.
 *
 * When signed out, favorites fall back to the on-device store so the
 * existing experience is unchanged. When signed in, all three lists live in
 * the database (owner-scoped by RLS) and sync across devices. On first login
 * after Phase 1-4 usage, locally saved favorites are merged into the cloud.
 */

interface CloudRecord {
  title_id: string;
  title: Title;
  saved_at: string;
  updated_at?: string;
  position_sec?: number;
}

export interface SavedTitleEntry {
  title: Title;
  savedAt: number;
  positionSec?: number;
}

export function useFavorites() {
  const { userId, loading: authLoading } = useAuth();
  const [favorites, setFavorites] = useState<SavedTitleEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLocal = useCallback(() => {
    const titles = getLocalFavorites();
    setFavorites(titles.map((t) => ({ title: t, savedAt: 0 })));
  }, []);

  const loadCloud = useCallback(async () => {
    const { data, error } = await supabase
      .from('favorites')
      .select('title_id, title, saved_at')
      .order('saved_at', { ascending: false });
    if (error) {
      setFavorites([]);
    } else {
      setFavorites(
        ((data ?? []) as CloudRecord[]).map((r) => ({
          title: r.title,
          savedAt: new Date(r.saved_at).getTime(),
        })),
      );
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!userId) {
      loadLocal();
      setLoading(false);
      return;
    }
    setLoading(true);
    (async () => {
      // One-time merge: push locally saved favorites (pre-account usage)
      // into the cloud list, then read the merged result back.
      const local = getLocalFavorites();
      if (local.length > 0) {
        await supabase.from('favorites').upsert(
          local.map((t) => ({ title_id: t.id, title: t })),
          { onConflict: 'user_id,title_id', ignoreDuplicates: true },
        );
      }
      await loadCloud();
      setLoading(false);
    })();
  }, [userId, authLoading, loadLocal, loadCloud]);

  const toggle = useCallback(
    async (title: Title): Promise<boolean> => {
      if (!userId) {
        // Signed out: keep the local behavior
        const ids = favorites.map((f) => f.title.id);
        const removing = ids.includes(title.id);
        if (removing) {
          setFavorites((prev) => prev.filter((f) => f.title.id !== title.id));
        } else {
          setFavorites((prev) => [{ title, savedAt: Date.now() }, ...prev]);
        }
        addLocalFavorite(title); // keep local mirror in sync
        if (removing) removeLocalFavorite(title.id);
        return !removing;
      }
      const exists = favorites.some((f) => f.title.id === title.id);
      if (exists) {
        setFavorites((prev) => prev.filter((f) => f.title.id !== title.id));
        await supabase.from('favorites').delete().eq('title_id', title.id);
        return false;
      }
      setFavorites((prev) => [{ title, savedAt: Date.now() }, ...prev]);
      await supabase
        .from('favorites')
        .upsert({ title_id: title.id, title }, { onConflict: 'user_id,title_id' });
      return true;
    },
    [userId, favorites],
  );

  const remove = useCallback(
    async (titleId: string) => {
      if (!userId) {
        removeLocalFavorite(titleId);
        setFavorites((prev) => prev.filter((f) => f.title.id !== titleId));
        return;
      }
      setFavorites((prev) => prev.filter((f) => f.title.id !== titleId));
      await supabase.from('favorites').delete().eq('title_id', titleId);
    },
    [userId],
  );

  return { favorites, loading, toggle, remove, isAccount: Boolean(userId) };
}

export function useWatchlist() {
  const { userId, loading: authLoading } = useAuth();
  const [items, setItems] = useState<SavedTitleEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCloud = useCallback(async () => {
    const { data, error } = await supabase
      .from('watchlist')
      .select('title_id, title, saved_at')
      .order('saved_at', { ascending: false });
    if (error) {
      setItems([]);
    } else {
      setItems(
        ((data ?? []) as CloudRecord[]).map((r) => ({
          title: r.title,
          savedAt: new Date(r.saved_at).getTime(),
        })),
      );
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!userId) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    (async () => {
      await loadCloud();
      setLoading(false);
    })();
  }, [userId, authLoading, loadCloud]);

  const toggle = useCallback(
    async (title: Title): Promise<boolean> => {
      if (!userId) return false; // watchlist requires an account
      const exists = items.some((i) => i.title.id === title.id);
      if (exists) {
        setItems((prev) => prev.filter((i) => i.title.id !== title.id));
        await supabase.from('watchlist').delete().eq('title_id', title.id);
        return false;
      }
      setItems((prev) => [{ title, savedAt: Date.now() }, ...prev]);
      await supabase
        .from('watchlist')
        .upsert({ title_id: title.id, title }, { onConflict: 'user_id,title_id' });
      return true;
    },
    [userId, items],
  );

  const remove = useCallback(
    async (titleId: string) => {
      setItems((prev) => prev.filter((i) => i.title.id !== titleId));
      await supabase.from('watchlist').delete().eq('title_id', titleId);
    },
    [],
  );

  return { items, loading, toggle, remove };
}

export function useWatchHistory() {
  const { userId, loading: authLoading } = useAuth();
  const [items, setItems] = useState<SavedTitleEntry[]>([]);
  const [loading, setLoading] = useState(true);
  // Guard against parallel upserts overwriting each other within one session.
  const pendingRef = useRef<Map<string, number>>(new Map());

  const loadCloud = useCallback(async () => {
    const { data, error } = await supabase
      .from('watch_history')
      .select('title_id, title, saved_at, updated_at, position_sec')
      .order('updated_at', { ascending: false })
      .limit(50);
    if (error) {
      setItems([]);
    } else {
      setItems(
        ((data ?? []) as CloudRecord[]).map((r) => ({
          title: r.title,
          savedAt: new Date(r.updated_at ?? r.saved_at).getTime(),
          positionSec: r.position_sec ?? 0,
        })),
      );
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!userId) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    (async () => {
      await loadCloud();
      setLoading(false);
    })();
  }, [userId, authLoading, loadCloud]);

  /** Record or update playback progress for a title. */
  const recordProgress = useCallback(
    async (title: Title, positionSec: number) => {
      if (!userId) return;
      pendingRef.current.set(title.id, positionSec);
      const position = positionSec;
      await new Promise((r) => setTimeout(r, 1500)); // debounce bursts of progress events
      if (pendingRef.current.get(title.id) !== position) return; // a newer update superseded this one
      pendingRef.current.delete(title.id);
      setItems((prev) => [
        { title, savedAt: Date.now(), positionSec: position },
        ...prev.filter((i) => i.title.id !== title.id),
      ]);
      await supabase.from('watch_history').upsert(
        { title_id: title.id, title, position_sec: Math.round(position), updated_at: new Date().toISOString() },
        { onConflict: 'user_id,title_id' },
      );
    },
    [userId],
  );

  const remove = useCallback(
    async (titleId: string) => {
      setItems((prev) => prev.filter((i) => i.title.id !== titleId));
      await supabase.from('watch_history').delete().eq('title_id', titleId);
    },
    [],
  );

  return { items, loading, recordProgress, remove };
}
