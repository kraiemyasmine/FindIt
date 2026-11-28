import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import LoginRequired from '../components/LoginRequired.jsx';
import { formatDateTime } from '../utils.js';

export default function Messages() {
  const { user, loading: authLoading } = useAuth();
  const { openAuth } = useOutletContext();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return undefined;
    let stopped = false;
    const load = () => api.conversations()
      .then((data) => { if (!stopped) { setConversations(data); setError(''); } })
      .catch((err) => { if (!stopped) setError(err.message); })
      .finally(() => { if (!stopped) setLoading(false); });
    load();
    const timer = setInterval(load, 15000);
    return () => { stopped = true; clearInterval(timer); };
  }, [user]);

  if (authLoading) return <section className="content-section"><p className="muted-text">Chargement…</p></section>;
  if (!user) return <LoginRequired onLogin={openAuth} text="Connecte-toi pour lire et envoyer des messages." />;

  return (
    <section className="content-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">MESSAGERIE</span>
          <h2>Mes messages</h2>
          <p>Échange avec les personnes liées à tes annonces, sans partager tes coordonnées.</p>
        </div>
      </div>

      {error && <div className="form-message error" role="alert">{error}</div>}
      {loading && <p className="muted-text">Chargement…</p>}

      {!loading && conversations.length > 0 && (
        <ul className="conversation-list">
          {conversations.map((c) => (
            <li key={`${c.announcementId}:${c.otherId}`}>
              <Link className={`conversation-row${c.unread ? ' unread' : ''}`}
                to={`/messages/${c.announcementId}/${c.otherId}`}>
                <span className="avatar" aria-hidden="true">{c.otherName.charAt(0).toUpperCase()}</span>
                <span className="conversation-main">
                  <strong>{c.otherName}</strong>
                  <span className="conversation-subject">à propos de « {c.announcementTitle} »</span>
                  <span className="conversation-preview">{c.lastFromMe ? 'Toi : ' : ''}{c.lastMessage}</span>
                </span>
                <span className="conversation-side">
                  <small>{formatDateTime(c.lastAt)}</small>
                  {c.unread > 0 && <span className="badge">{c.unread}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {!loading && conversations.length === 0 && !error && (
        <div className="empty-state">
          <span>💬</span>
          <h3>Aucun message pour l’instant</h3>
          <p>Ouvre une annonce et utilise « Contacter » pour écrire à son auteur.</p>
          <Link className="button button-primary" to="/">Voir les annonces</Link>
        </div>
      )}
    </section>
  );
}
