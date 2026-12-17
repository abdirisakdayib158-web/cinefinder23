import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/data/auth';
import {
  AccountShell, AccountInput, AccountButton, FormError, FormSuccess, AuthSwitchLink,
} from './AccountShell';

export function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { error: err } = await requestPasswordReset(email.trim());
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    setSent(true);
  };

  return (
    <AccountShell
      title="Reset your password"
      subtitle="Enter the email you signed up with and we'll send you a secure reset link."
      footer={<AuthSwitchLink text="Remembered it?" linkText="Back to login" to="/login" />}
    >
      {sent ? (
        <div className="space-y-5 text-center">
          <FormSuccess message={`If an account exists for ${email}, a reset link is on its way.`} />
          <p className="text-sm leading-relaxed text-neutral-400">
            Open the link in this browser to choose a new password. The link expires shortly for
            your security.
          </p>
          <Link
            to="/login"
            className="inline-block rounded-full bg-white/10 px-6 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
          >
            Back to login
          </Link>
        </div>
      ) : (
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
          <AccountButton busy={busy}>Send Reset Link</AccountButton>
        </form>
      )}
    </AccountShell>
  );
}
