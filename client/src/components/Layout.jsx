import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import AuthModal from './AuthModal.jsx';

// Structure commune à toutes les pages : barre du haut, contenu, pied de page.
export default function Layout() {
  const [authOpen, setAuthOpen] = useState(false);
  const { pathname } = useLocation();

  // Remonte en haut de page à chaque changement de page.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const openAuth = () => setAuthOpen(true);

  return (
    <>
      <Navbar onLoginClick={openAuth} />
      <main id="accueil">
        {/* Les pages récupèrent openAuth avec useOutletContext() */}
        <Outlet context={{ openAuth }} />
      </main>
      <footer>
        <Link className="brand footer-brand" to="/"><span className="brand-mark">F</span><span>FindIt</span></Link>
        <p>Une communauté plus solidaire, un objet à la fois.</p>
        <span className="footer-note">Projet pédagogique · Version 2.1</span>
      </footer>
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
    </>
  );
}
