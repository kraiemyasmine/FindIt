import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar({ onLoginClick }) {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [unread, setUnread] = useState(0);

  // Nombre de messages non lus : mis à jour à chaque changement de page et toutes les 30 s.
  useEffect(() => {
    if (!user) { setUnread(0); return undefined; }
    let stopped = false;
    const load = () => api.unreadCount()
      .then((data) => { if (!stopped) setUnread(data.count); })
      .catch(() => {});
    load();
    const timer = setInterval(load, 30000);
    return () => { stopped = true; clearInterval(timer); };
  }, [user, pathname]);

  return (
    <header className="topbar">
      <Link className="brand" to="/" aria-label="FindIt, accueil">
        <span className="brand-mark">F</span><span>FindIt</span>
      </Link>
      <nav aria-label="Navigation principale">
        <NavLink to="/" end>Annonces</NavLink>
        <NavLink to="/publier">Publier</NavLink>
        {user && <NavLink to="/mes-annonces">Mes annonces</NavLink>}
        {user && <NavLink className="nav-profile" to="/profil">Profil</NavLink>}
        {user && (
          <NavLink to="/messages">
            Messages{unread > 0 && <span className="badge" aria-label={`${unread} non lus`}>{unread}</span>}
          </NavLink>
        )}
      </nav>
      <div className="user-area">
        {user ? (
          <>
            <Link className="user-chip" to="/profil" title="Mon profil">👤 {user.name}</Link>
            <button className="button button-secondary small" onClick={logout}>Déconnexion</button>
          </>
        ) : (
          <button className="button button-primary small" onClick={onLoginClick}>Connexion</button>
        )}
      </div>
    </header>
  );
}
