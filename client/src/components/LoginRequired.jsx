export default function LoginRequired({ onLogin, text = 'Connecte-toi pour accéder à cette page.' }) {
  return (
    <section className="content-section">
      <div className="empty-state">
        <span>🔒</span>
        <h3>Connexion requise</h3>
        <p>{text}</p>
        <button className="button button-primary" type="button" onClick={onLogin}>Connexion / Inscription</button>
      </div>
    </section>
  );
}
