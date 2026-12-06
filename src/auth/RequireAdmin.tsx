import { Navigate, Outlet, useLocation } from 'react-router';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthProvider';

export function RequireAdmin() {
  const { session, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="container muted">Loading…</p>;
  if (!session) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) {
    return (
      <div className="container narrow">
        <h1>Not authorized</h1>
        <p>This account isn't an admin. Add its user id to <code>admin_users</code> in Supabase.</p>
        <button className="btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div>
    );
  }
  return <Outlet />;
}
