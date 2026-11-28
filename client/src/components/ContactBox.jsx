import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function ContactBox({ item, onLogin }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user?.id === item.userId) {
    return (
      <div className="contact-box">
        <h3>Messages</h3>
        <p>Les personnes intéressées par ton annonce t’écrivent via la messagerie.</p>
        <Link className="button button-secondary" to="/messages">Voir mes messages</Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="contact-box">
        <h3>Contacter {item.authorName}</h3>
        <p>Connecte-toi pour envoyer un message à l’auteur de cette annonce.</p>
        <button className="button button-primary" type="button" onClick={onLogin}>Connexion / Inscription</button>
      </div>
    );
  }

  async function send(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.sendMessage({ announcementId: item.id, body });
      navigate(`/messages/${item.id}/${item.userId}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="contact-box" onSubmit={send}>
      <h3>Contacter {item.authorName}</h3>
      <p>
        {item.type === 'found'
          ? 'C’est ton objet ? Décris-le (couleur, détails, contenu) pour prouver qu’il t’appartient.'
          : 'Tu l’as vu ou trouvé ? Dis où et quand.'}
      </p>
      {error && <div className="form-message error" role="alert">{error}</div>}
      <textarea rows="4" maxLength="1000" value={body} onChange={(e) => setBody(e.target.value)}
        placeholder="Écris ton message…" aria-label="Ton message" />
      <button className="button button-primary" type="submit" disabled={busy || !body.trim()}>
        {busy ? 'Envoi…' : 'Envoyer le message'}
      </button>
    </form>
  );
}
