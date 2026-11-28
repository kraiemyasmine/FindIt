import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { ICONS, STATUS_LABELS, TYPE_LABELS } from '../constants.js';
import { useAuth } from '../context/AuthContext.jsx';
import ContactBox from '../components/ContactBox.jsx';
import { formatDate, formatDateTime } from '../utils.js';

export default function AnnouncementDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { openAuth } = useOutletContext();
  const location = useLocation();
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(id)
      .then((data) => { setItem(data); setError(''); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  async function toggle() {
    try { setItem(await api.toggleStatus(item.id)); }
    catch (err) { setError(err.message); }
  }

  async function remove() {
    if (!window.confirm(`Supprimer l’annonce « ${item.title} » ? Cette action est irréversible.`)) return;
    try { await api.remove(item.id); navigate('/mes-annonces'); }
    catch (err) { setError(err.message); }
  }

  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setNotice('Lien copié dans le presse-papiers.');
    } catch {
      setNotice('Copie impossible : copie l’adresse depuis la barre du navigateur.');
    }
  }

  if (loading) return <section className="content-section"><p className="muted-text">Chargement…</p></section>;

  if (error && !item) {
    return (
      <section className="content-section">
        <div className="empty-state">
          <span>🧭</span>
          <h3>Annonce introuvable</h3>
          <p>{error}</p>
          <Link className="button button-secondary" to="/">Retour aux annonces</Link>
        </div>
      </section>
    );
  }

  const isOwner = user?.id === item.userId;
  const retrieved = item.status === 'retrieved';

  return (
    <section className="content-section detail-page">
      <Link className="back-link" to="/">← Retour aux annonces</Link>
      {notice && <div className="form-message success" role="status">{notice}</div>}
      {error && <div className="form-message error" role="alert">{error}</div>}

      <article className="detail-card">
        {item.photoUrl
          ? <img className="detail-photo" src={item.photoUrl} alt={item.title} />
          : <div className="detail-photo placeholder" aria-hidden="true">{ICONS[item.category] || '📦'}</div>}

        <div className="detail-body">
          <div className="card-top">
            <span className="category-pill">{ICONS[item.category] || '📦'} {item.category}</span>
            <span className={`type-pill ${item.type}`}>{TYPE_LABELS[item.type]}</span>
            <span className={`status-pill ${item.status}`}>{STATUS_LABELS[item.status]}</span>
          </div>
          <h1 className="detail-title">{item.title}</h1>
          <p className="detail-description">{item.description}</p>

          <dl className="detail-info">
            <div><dt>📍 Lieu</dt><dd>{item.location}</dd></div>
            <div><dt>📅 Date</dt><dd>{formatDate(item.date)}</dd></div>
            <div><dt>👤 Publié par</dt><dd>{item.authorName}</dd></div>
            <div><dt>🕒 Publié le</dt><dd>{formatDateTime(item.createdAt)}</dd></div>
            {item.contact && <div><dt>✉️ Contact</dt><dd>{item.contact}</dd></div>}
          </dl>

          <div className="detail-actions">
            <button className="button button-secondary" type="button" onClick={share}>🔗 Partager</button>
            {isOwner && (
              <>
                <button className="button button-secondary" type="button" onClick={toggle}>
                  {retrieved ? '↶ Remettre comme non récupéré' : '✓ Marquer comme récupéré'}
                </button>
                <Link className="button button-secondary" to={`/modifier/${item.id}`}>✎ Modifier</Link>
                <button className="button button-danger" type="button" onClick={remove}>Supprimer</button>
              </>
            )}
          </div>
        </div>
      </article>

      <ContactBox item={item} onLogin={openAuth} />
    </section>
  );
}
