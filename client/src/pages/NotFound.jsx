import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <section className="content-section">
      <div className="empty-state">
        <span>🧭</span>
        <h3>Page introuvable</h3>
        <p>Cette page n’existe pas ou a été déplacée.</p>
        <Link className="button button-primary" to="/">Retour à l’accueil</Link>
      </div>
    </section>
  );
}
