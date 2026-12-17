import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/data/auth';
import {
  AccountShell, AccountInput, AccountButton, FormError, AuthSwitchLink,
} from './AccountShell';

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { error: err } = await signIn(email.trim(), password);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    navigate('/');
  };

  return (
    <AccountShell
      title="Welcome back"
      subtitle="Log in to sync your favorites, watchlist and continue watching across devices."
      footer={<AuthSwitchLink text="New to CineFinder?" linkText="Create an account" to="/signup" />}
    >
      <form onSubmit={submit} className="space-y-5">
        <FormError message={error} />
        <AccountInput
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="email"
        />
        <AccountInput
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Your password"
          autoComplete="current-password"
        />
        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-neutral-300">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded accent-[#e50914]"
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-sm font-medium text-accent hover:text-accent-soft">
            Forgot password?
          </Link>
        </div>
        <AccountButton busy={busy}>Log In</AccountButton>
      </form>
    </AccountShell>
  );
}
