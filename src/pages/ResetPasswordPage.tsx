import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/data/auth';
import {
  AccountShell, AccountInput, AccountButton, FormError, FormSuccess,
} from './AccountShell';

/** Arrives here from the email reset link (Supabase recovery session). */
export function ResetPasswordPage() {
  const { changePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setBusy(true);
    const { error: err } = await changePassword(password);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    setSuccess(true);
    setTimeout(() => navigate('/'), 2000);
  };

  return (
    <AccountShell
      title="Choose a new password"
      subtitle="Pick something strong — at least 8 characters."
    >
      {success ? (
        <div className="space-y-5 text-center">
          <FormSuccess message="Password updated. Taking you home…" />
          <Link
            to="/"
            className="inline-block rounded-full bg-accent px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-colors hover:bg-accent-soft"
          >
            Go home
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <FormError message={error} />
          <AccountInput
            label="New password"
            type="password"
            value={password}
            onChange={setPassword}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
          <AccountInput
            label="Confirm new password"
            type="password"
            value={confirm}
            onChange={setConfirm}
            placeholder="Repeat new password"
            autoComplete="new-password"
          />
          <AccountButton busy={busy}>Update Password</AccountButton>
        </form>
      )}
    </AccountShell>
  );
}
