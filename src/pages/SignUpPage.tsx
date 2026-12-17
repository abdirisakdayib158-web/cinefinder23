import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { useAuth } from '@/data/auth';
import {
  AccountShell, AccountInput, AccountButton, FormError, FormSuccess, AuthSwitchLink,
} from './AccountShell';

export function SignUpPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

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
    const { error: err } = await signUp(fullName.trim(), email.trim(), password);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    setDone(true);
    // Supabase may already have a session (email confirmation off) — go home.
    setTimeout(() => navigate('/'), 2500);
  };

  if (done) {
    return (
      <AccountShell
        title="Check your inbox"
        subtitle="We sent a confirmation link to your email address. Click it to activate your account, then log in."
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-500/15 ring-1 ring-green-500/30">
            <MailCheck className="h-7 w-7 text-green-400" />
          </span>
          <FormSuccess message={email ? `Confirmation email sent to ${email}` : ''} />
          <Link
            to="/login"
            className="rounded-full bg-white/10 px-6 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
          >
            Go to login
          </Link>
        </div>
      </AccountShell>
    );
  }

  return (
    <AccountShell
      title="Create your account"
      subtitle="One account for favorites, watchlist and continue watching — on every device."
      footer={<AuthSwitchLink text="Already have an account?" linkText="Log in" to="/login" />}
    >
      <form onSubmit={submit} className="space-y-5">
        <FormError message={error} />
        <AccountInput
          label="Full name"
          type="text"
          value={fullName}
          onChange={setFullName}
          placeholder="Jane Doe"
          autoComplete="name"
        />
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
          placeholder="At least 8 characters"
          autoComplete="new-password"
        />
        <AccountInput
          label="Confirm password"
          type="password"
          value={confirm}
          onChange={setConfirm}
          placeholder="Repeat your password"
          autoComplete="new-password"
        />
        <AccountButton busy={busy}>Create Account</AccountButton>
      </form>
    </AccountShell>
  );
}
