import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import LoginRequired from '../components/LoginRequired.jsx';
import { formatDateTime } from '../utils.js';

export default function Conversation() {
  const { announcementId, otherId } = useParams();
  const { user, loading: authLoading } = useAuth();
  const { openAuth } = useOutletContext();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef(null);

  async function load() {
    try {
      setData(await api.conversation(announcementId, otherId));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  // Chargement initial, puis actualisation toutes les 10 s.
  useEffect(() => {
    if (!user) return undefined;
    setData(null);
    load();
    const timer = setInterval(load, 10000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, announcementId, otherId]);

  // Fait défiler jusqu'au dernier message.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [data?.messages.length]);

  async function send(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.sendMessage({ announcementId: Number(announcementId), toUserId: Number(otherId), body });
      setBody('');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (authLoading) return <section className="content-section"><p className="muted-text">Chargement…</p></section>;
  if (!user) return <LoginRequired onLogin={openAuth} text="Connecte-toi pour lire tes messages." />;

  if (!data) {
    return (
      <section className="content-section">
        {error
          ? <div className="empty-state"><span>🚫</span><h3>Conversation introuvable</h3><p>{error}</p>
              <Link className="button button-secondary" to="/messages">Retour aux messages</Link></div>
          : <p className="muted-text">Chargement…</p>}
      </section>
    );
  }

  return (
    <section className="content-section chat-page">
      <Link className="back-link" to="/messages">← Tous les messages</Link>
      <div className="chat-header">
        <h2>{data.other.name}</h2>
        <p>À propos de <Link to={`/annonces/${data.announcement.id}`}>« {data.announcement.title} »</Link></p>
      </div>

      <div className="chat-box" aria-live="polite">
        {data.messages.length === 0 && <p className="muted-text">Aucun message dans cette conversation.</p>}
        {data.messages.map((m) => (
          <div key={m.id} className={`bubble ${m.fromMe ? 'me' : 'them'}`}>
            <p>{m.body}</p>
            <small>{formatDateTime(m.createdAt)}</small>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {error && <div className="form-message error" role="alert">{error}</div>}
      <form className="chat-form" onSubmit={send}>
        <textarea rows="2" maxLength="1000" value={body} onChange={(e) => setBody(e.target.value)}
          placeholder="Écris ta réponse…" aria-label="Ton message" />
        <button className="button button-primary" type="submit" disabled={busy || !body.trim()}>Envoyer</button>
      </form>
    </section>
  );
}
