import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../../auth/AuthProvider';
import { TextField } from '../../components/Field';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

export function AdminLogin() {
  const { session, loading } = useAuth();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const from = (location.state as { from?: string } | null)?.from ?? '/admin';

  if (!loading && session) return <Navigate to={from} replace />;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get('email')),
      password: String(form.get('password')),
    });
    setBusy(false);
    if (error) setError(error.message);
    // On success, AuthProvider updates and the <Navigate> above redirects.
  }

  return (
    <section className="container narrow">
      <h1>Admin sign in</h1>
      {!isSupabaseConfigured && (
        <p className="error">Supabase isn't configured. Copy .env.example to .env.local first.</p>
      )}
      <form className="form" onSubmit={onSubmit}>
        <TextField label="Email" name="email" type="email" required autoComplete="email" />
        <TextField label="Password" name="password" type="password" required autoComplete="current-password" />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </section>
  );
}
