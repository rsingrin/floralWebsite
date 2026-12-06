import { Link, NavLink, Outlet } from 'react-router';

const YEAR = new Date().getFullYear();

const NAV = [
  { to: '/services', label: 'Services' },
  { to: '/gallery', label: 'Gallery' },
];

export function SiteLayout() {
  return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">Floral Studio</Link>
          <nav className="nav">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to}>{n.label}</NavLink>
            ))}
            <Link to="/book" className="btn btn-small">Book a consultation</Link>
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container">
          <p>© {YEAR} Floral Studio · <Link to="/admin">Admin</Link></p>
        </div>
      </footer>
    </>
  );
}
