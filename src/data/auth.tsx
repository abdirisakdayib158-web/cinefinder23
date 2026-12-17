import {
  createContext, useCallback, useContext, useEffect, useMemo, useState,
  type ReactNode,
} from 'react';
import { createClient } from '@supabase/supabase-js';

/**
 * Account layer: Supabase email/password auth for CineFinder users.
 * One client instance is shared app-wide; session state is exposed through
 * the AuthContext so the navbar and account pages can react to login/logout.
 */

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);

export interface Profile {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  createdAt: string;
}

interface AuthState {
  userId: string | null;
  email: string | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (fullName: string, email: string, password: string) => Promise<{ error: string | null }>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (patch: { fullName?: string; avatarUrl?: string | null }) => Promise<{ error: string | null }>;
  changePassword: (newPassword: string) => Promise<{ error: string | null }>;
  requestPasswordReset: (email: string) => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

const friendlyError = (message: string): string => {
  if (message.includes('already registered') || message.includes('already exists')) {
    return 'An account with this email already exists. Try logging in instead.';
  }
  if (message.includes('Invalid login')) {
    return 'Incorrect email or password.';
  }
  if (message.includes('rate limit') || message.includes('too many')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (message.toLowerCase().includes('password')) {
    return message;
  }
  return 'Something went wrong. Please try again.';
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (uid: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url, created_at')
      .eq('id', uid)
      .maybeSingle();
    if (data) {
      setProfile({
        id: data.id,
        fullName: data.full_name,
        avatarUrl: data.avatar_url,
        createdAt: data.created_at,
      });
    } else {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUserId(data.session?.user.id ?? null);
      setEmail(data.session?.user.email ?? null);
      if (data.session) loadProfile(data.session.user.id);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      setUserId(session?.user.id ?? null);
      setEmail(session?.user.email ?? null);
      if (session) {
        (async () => loadProfile(session.user.id))();
      } else {
        setProfile(null);
      }
      if (event === 'SIGNED_OUT') setProfile(null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signUp = useCallback(
    async (fullName: string, mail: string, password: string) => {
      const { data, error } = await supabase.auth.signUp({
        email: mail,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) return { error: friendlyError(error.message) };
      // Supabase sends a confirmation email by default when "Confirm email"
      // is enabled; the profile trigger creates the row either way.
      if (data.session) await loadProfile(data.session.user.id);
      return { error: null };
    },
    [loadProfile],
  );

  const signIn = useCallback(async (mail: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: mail, password });
    return { error: error ? friendlyError(error.message) : null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const updateProfile = useCallback(
    async (patch: { fullName?: string; avatarUrl?: string | null }) => {
      if (!userId) return { error: 'Not signed in.' };
      const update: Record<string, unknown> = {};
      if (patch.fullName !== undefined) update.full_name = patch.fullName;
      if (patch.avatarUrl !== undefined) update.avatar_url = patch.avatarUrl;
      const { error } = await supabase.from('profiles').update(update).eq('id', userId);
      if (error) return { error: friendlyError(error.message) };
      if (patch.fullName !== undefined) {
        setProfile((p) => (p ? { ...p, fullName: patch.fullName! } : p));
      }
      if (patch.avatarUrl !== undefined) {
        setProfile((p) => (p ? { ...p, avatarUrl: patch.avatarUrl ?? null } : p));
      }
      return { error: null };
    },
    [userId],
  );

  const changePassword = useCallback(async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    return { error: error ? friendlyError(error.message) : null };
  }, []);

  const requestPasswordReset = useCallback(async (mail: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(mail, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error: error ? friendlyError(error.message) : null };
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      userId,
      email,
      profile,
      loading,
      signUp,
      signIn,
      signOut,
      updateProfile,
      changePassword,
      requestPasswordReset,
      refreshProfile: async () => {
        if (userId) await loadProfile(userId);
      },
    }),
    [userId, email, profile, loading, signUp, signIn, signOut, updateProfile, changePassword, requestPasswordReset, loadProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
