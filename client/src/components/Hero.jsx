import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow"><span className="status-dot"></span> LA COMMUNAUTÉ S'ENTRAIDE</span>
        <h1>Perdu quelque chose ?<br /><span>Retrouvons-le ensemble.</span></h1>
        <p>Le point de rencontre des objets perdus et trouvés sur le campus.</p>
        <Link className="button button-primary" to="/publier">+ Publier une annonce</Link>
      </div>
      <div className="hero-art" aria-hidden="true">
        <div className="art-circle circle-one"></div>
        <div className="art-circle circle-two"></div>
        <div className="art-card">
          <span className="art-emoji">🔑</span>
          <span className="art-lines"></span>
          <span className="art-lines short"></span>
          <span className="art-tag">Objet retrouvé</span>
        </div>
        <span className="floating-emoji emoji-one">🎒</span>
        <span className="floating-emoji emoji-two">🎧</span>
        <span className="floating-emoji emoji-three">📚</span>
      </div>
    </section>
  );
}
