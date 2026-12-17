import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Loader2, LogOut, KeyRound, History, Bookmark, Heart } from 'lucide-react';
import { useAuth } from '@/data/auth';
import { supabase } from '@/data/supabaseClient';
import { AccountButton, FormError, FormSuccess } from './AccountShell';

function ProfileSection({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl bg-surface-raised p-6 ring-1 ring-white/10">
      <h2 className="mb-5 flex items-center gap-2 font-display text-base font-semibold text-white">
        {icon}
        {title}
      </h2>
      {children}
    </section>
  );
}

export function ProfilePage() {
  const { email, profile, loading, updateProfile, changePassword, signOut } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(profile?.fullName ?? '');
  const [savingName, setSavingName] = useState(false);
  const [nameMsg, setNameMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 pb-24 pt-40">
        <div className="h-64 animate-pulse-soft rounded-2xl bg-surface-overlay" />
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="mx-auto max-w-3xl px-4 pb-24 pt-40 text-center">
        <p className="text-neutral-400">You need to be logged in to view your profile.</p>
        <Link to="/login" className="mt-4 inline-block rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white">
          Log in
        </Link>
      </main>
    );
  }

  const avatarUrl = profile.avatarUrl ?? '';
  const initial = (profile.fullName || email || 'U').charAt(0).toUpperCase();

  const pickAvatar = () => fileRef.current?.click();

  const onAvatarSelected = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setNameMsg({ ok: false, text: 'Please choose an image file.' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setNameMsg({ ok: false, text: 'Image must be under 2 MB.' });
      return;
    }
    setUploadingAvatar(true);
    setNameMsg(null);
    const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
    const path = `${profile.id}/avatar-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true, contentType: file.type });
    if (upErr) {
      setUploadingAvatar(false);
      setNameMsg({ ok: false, text: 'Could not upload image. Please try again.' });
      return;
    }
    const { data } = supabase.storage.from('avatars').getPublicUrl(path);
    await updateProfile({ avatarUrl: data.publicUrl });
    setUploadingAvatar(false);
    setNameMsg({ ok: true, text: 'Profile picture updated.' });
  };

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    setSavingName(true);
    setNameMsg(null);
    const { error } = await updateProfile({ fullName: name.trim() });
    setSavingName(false);
    setNameMsg(error ? { ok: false, text: error } : { ok: true, text: 'Name updated.' });
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (password !== confirm) {
      setPwMsg({ ok: false, text: 'Passwords do not match.' });
      return;
    }
    if (password.length < 8) {
      setPwMsg({ ok: false, text: 'Password must be at least 8 characters.' });
      return;
    }
    setSavingPassword(true);
    const { error } = await changePassword(password);
    setSavingPassword(false);
    if (error) {
      setPwMsg({ ok: false, text: error });
      return;
    }
    setPwMsg({ ok: true, text: 'Password changed.' });
    setPassword('');
    setConfirm('');
  };

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-32 sm:px-6">
      <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">My Profile</h1>
      <p className="mt-2 text-sm text-neutral-400">Manage your account details and security.</p>

      <div className="mt-8 space-y-6">
        {/* Identity */}
        <ProfileSection icon={<Camera className="h-4 w-4 text-accent" />} title="Profile picture & name">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
            <div className="relative">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Your profile"
                  className="h-24 w-24 rounded-full object-cover ring-2 ring-accent/40"
                />
              ) : (
                <span className="flex h-24 w-24 items-center justify-center rounded-full bg-accent/15 font-display text-3xl font-bold text-accent ring-2 ring-accent/40">
                  {initial}
                </span>
              )}
              <button
                onClick={pickAvatar}
                disabled={uploadingAvatar}
                aria-label="Change profile picture"
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-accent shadow-lg shadow-accent/30 transition-transform hover:scale-110 disabled:opacity-60"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-4 w-4 animate-spin text-white" />
                ) : (
                  <Camera className="h-4 w-4 text-white" />
                )}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) onAvatarSelected(f);
                  e.target.value = '';
                }}
              />
            </div>
            <form onSubmit={saveName} className="w-full space-y-4">
              <FormError message={nameMsg && !nameMsg.ok ? nameMsg.text : ''} />
              <FormSuccess message={nameMsg && nameMsg.ok ? nameMsg.text : ''} />
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-neutral-400">
                  Full name
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border-0 bg-surface-overlay px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-neutral-400">
                  Email
                </span>
                <input
                  type="email"
                  value={email ?? ''}
                  disabled
                  className="w-full cursor-not-allowed rounded-xl border-0 bg-surface-overlay/50 px-4 py-3 text-sm text-neutral-400 ring-1 ring-white/10 focus:outline-none"
                />
              </label>
              <AccountButton type="button" busy={savingName} onClick={saveName}>Save changes</AccountButton>
            </form>
          </div>
        </ProfileSection>

        {/* Links to personal sections */}
        <ProfileSection icon={<History className="h-4 w-4 text-accent" />} title="Your activity">
          <div className="grid gap-3 sm:grid-cols-3">
            <Link to="/favorites" className="flex items-center gap-3 rounded-xl bg-surface-overlay px-4 py-3 text-sm font-medium text-white ring-1 ring-white/10 transition-colors hover:ring-accent/40">
              <Heart className="h-4 w-4 text-accent" /> Favorites
            </Link>
            <Link to="/watchlist" className="flex items-center gap-3 rounded-xl bg-surface-overlay px-4 py-3 text-sm font-medium text-white ring-1 ring-white/10 transition-colors hover:ring-accent/40">
              <Bookmark className="h-4 w-4 text-accent" /> Watchlist
            </Link>
            <Link to="/continue" className="flex items-center gap-3 rounded-xl bg-surface-overlay px-4 py-3 text-sm font-medium text-white ring-1 ring-white/10 transition-colors hover:ring-accent/40">
              <History className="h-4 w-4 text-accent" /> Continue Watching
            </Link>
          </div>
        </ProfileSection>

        {/* Security */}
        <ProfileSection icon={<KeyRound className="h-4 w-4 text-accent" />} title="Change password">
          <form onSubmit={savePassword} className="max-w-md space-y-4">
            <FormError message={pwMsg && !pwMsg.ok ? pwMsg.text : ''} />
            <FormSuccess message={pwMsg && pwMsg.ok ? pwMsg.text : ''} />
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-neutral-400">
                New password
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                className="w-full rounded-xl border-0 bg-surface-overlay px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-neutral-400">
                Confirm new password
              </span>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                className="w-full rounded-xl border-0 bg-surface-overlay px-4 py-3 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </label>
            <AccountButton type="button" busy={savingPassword} onClick={savePassword}>Update password</AccountButton>
          </form>
        </ProfileSection>

        <button
          onClick={() => signOut()}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/30 bg-red-500/5 px-5 py-3.5 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/15"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </main>
  );
}
