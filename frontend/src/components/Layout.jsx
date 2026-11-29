import { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Navbar from './Navbar.jsx';

// Structure commune aux pages du site : barre du haut, contenu, pied de page.
export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Remonte en haut de page à chaque changement de page.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  // Envoie vers la page de connexion en mémorisant la page actuelle pour y revenir ensuite.
  const openAuth = () => navigate('/connexion', { state: { from: pathname } });

  return (
    <>
      <Navbar onLoginClick={openAuth} />
      <main id="accueil">
        <Outlet context={{ openAuth }} />
      </main>
      <footer>
        <Link className="brand footer-brand" to="/"><span className="brand-mark">F</span><span>FindIt</span></Link>
        <p>Une communauté plus solidaire, un objet à la fois.</p>
        <span className="footer-note">Projet pédagogique · Version 2.1</span>
      </footer>
    </>
  );
}
