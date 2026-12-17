import { useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Clapperboard, Loader2 } from 'lucide-react';

/** Shared shell for all account pages (login, sign up, password reset). */
export function AccountShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-28">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black via-surface to-surface" />
      <div className="relative w-full max-w-md animate-fade-in-up">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent shadow-lg shadow-accent/30">
            <Clapperboard className="h-7 w-7 text-white" />
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-400">{subtitle}</p>
        </div>
        <div className="rounded-2xl bg-surface-raised p-6 ring-1 ring-white/10 sm:p-8">
          {children}
        </div>
        {footer && (
          <p className="mt-6 text-center text-sm text-neutral-400">{footer}</p>
        )}
      </div>
    </main>
  );
}

export function AccountInput({
  label, type, value, onChange, placeholder, autoComplete, required = true,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-widest text-neutral-400">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e: { target: { value: string } }) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="w-full rounded-xl border-0 bg-surface-overlay px-4 py-3 text-sm text-white ring-1 ring-white/10 transition-shadow placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-accent"
      />
    </label>
  );
}

export function AccountButton({
  children, busy, onClick, type = 'submit',
}: {
  children: ReactNode;
  busy?: boolean;
  onClick?: (e: FormEvent) => void;
  type?: 'submit' | 'button';
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={busy}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="rounded-lg bg-red-500/10 px-4 py-2.5 text-sm text-red-400 ring-1 ring-red-500/20">
      {message}
    </p>
  );
}

export function FormSuccess({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="rounded-lg bg-green-500/10 px-4 py-2.5 text-sm text-green-400 ring-1 ring-green-500/20">
      {message}
    </p>
  );
}

export function AuthSwitchLink({ text, linkText, to }: { text: string; linkText: string; to: string }) {
  return (
    <span>
      {text}{' '}
      <Link to={to} className="font-semibold text-accent hover:text-accent-soft">
        {linkText}
      </Link>
    </span>
  );
}
