import { useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';

export default function Layout({ children }) {
  const { isAdmin, logout } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand" aria-label="Trident Cricket home">
            <img src="/trident-logo.png" alt="itTrident" />
            <span>Cricket</span>
          </Link>
          <nav>
            <NavLink to="/" end>Scores</NavLink>
            {isAdmin ? (
              <>
                <NavLink to="/admin">Scorer</NavLink>
                <button type="button" className="link" onClick={logout}>Logout</button>
              </>
            ) : (
              <NavLink to="/login">Login</NavLink>
            )}
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
