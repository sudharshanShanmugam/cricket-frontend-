import { useCallback, useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { Sheet } from './ui.jsx';

export default function Layout({ children }) {
  const { isAdmin, logout } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const [askLogout, setAskLogout] = useState(false);
  const closeLogout = useCallback(() => setAskLogout(false), []);
  const confirmLogout = () => {
    closeLogout();
    logout();
  };

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand" aria-label="Trident Cricket Tournaments home">
            <img src="/trident-logo.png" alt="itTrident" />
            <span>Cricket Tournaments</span>
          </Link>
          <nav>
            <NavLink to="/" end>Scores</NavLink>
            {isAdmin ? (
              <>
                <NavLink to="/admin">Scorer</NavLink>
                <button type="button" className="link" onClick={() => setAskLogout(true)}>Logout</button>
              </>
            ) : (
              <NavLink to="/login">Login</NavLink>
            )}
          </nav>
        </div>
      </header>
      <main>{children}</main>
      {askLogout && isAdmin && (
        <Sheet title="Logout" onClose={closeLogout}>
          <p>Log out of the scorer account?</p>
          <div className="actions">
            <button type="button" className="btn" onClick={closeLogout}>Cancel</button>
            <button type="button" className="btn danger-solid" onClick={confirmLogout}>Logout</button>
          </div>
        </Sheet>
      )}
    </>
  );
}
