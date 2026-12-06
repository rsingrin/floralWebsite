import { Link, NavLink, Outlet } from 'react-router';
import { supabase } from '../lib/supabase';
import { useAuth } from '../auth/AuthProvider';

export function AdminLayout() {
  const { session } = useAuth();
  return (
    <div className="admin">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/admin" className="brand">Studio Admin</Link>
          <nav className="nav">
            <NavLink to="/admin" end>Bookings</NavLink>
            <NavLink to="/admin/gallery">Gallery</NavLink>
            <Link to="/">View site</Link>
            <span className="muted small">{session?.user.email}</span>
            <button className="btn btn-small btn-ghost" onClick={() => supabase.auth.signOut()}>
              Sign out
            </button>
          </nav>
        </div>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
