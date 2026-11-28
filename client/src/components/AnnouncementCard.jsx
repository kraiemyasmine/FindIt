import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { ICONS, STATUS_LABELS, TYPE_LABELS } from '../constants.js';
import { formatDate } from '../utils.js';

// La carte gère elle-même ses actions (récupéré / modifier / supprimer).
// onChanged() est appelé après un changement pour recharger la liste.
export default function AnnouncementCard({ item, isOwner, onChanged }) {
  const navigate = useNavigate();
  const retrieved = item.status === 'retrieved';

  async function toggle() {
    try { await api.toggleStatus(item.id); onChanged(); }
    catch (err) { window.alert(err.message); }
  }

  async function remove() {
    if (!window.confirm(`Supprimer l’annonce « ${item.title} » ? Cette action est irréversible.`)) return;
    try { await api.remove(item.id); onChanged(); }
    catch (err) { window.alert(err.message); }
  }

  return (
    <article className="announcement-card">
      {item.photoUrl && (
        <Link to={`/annonces/${item.id}`}>
          <img className="card-photo" src={item.photoUrl} alt={item.title} />
        </Link>
      )}
      <div className="card-top">
        <span className="category-pill">{ICONS[item.category] || '📦'} {item.category}</span>
        <span className={`type-pill ${item.type}`}>{TYPE_LABELS[item.type]}</span>
      </div>
      <h3><Link className="card-title-link" to={`/annonces/${item.id}`}>{item.title}</Link></h3>
      <p className="card-description">{item.description}</p>
      <div className="card-meta">
        <span>📍 {item.location}</span>
        <span>📅 {formatDate(item.date)}</span>
        <span>👤 {item.authorName}</span>
      </div>
      <div className="card-bottom">
        <span className={`status-pill ${item.status}`}>{STATUS_LABELS[item.status]}</span>
        <div className="card-actions">
          <Link className="icon-button" to={`/annonces/${item.id}`} title="Voir le détail" aria-label="Voir le détail">→</Link>
          {isOwner && (
            <>
              <button type="button" className="icon-button" onClick={toggle}
                title={retrieved ? 'Remettre comme non récupéré' : 'Marquer comme récupéré'}
                aria-label={retrieved ? 'Remettre comme non récupéré' : 'Marquer comme récupéré'}>
                {retrieved ? '↶' : '✓'}
              </button>
              <button type="button" className="icon-button" onClick={() => navigate(`/modifier/${item.id}`)}
                title="Modifier l’annonce" aria-label="Modifier l’annonce">✎</button>
              <button type="button" className="icon-button delete" onClick={remove}
                title="Supprimer l’annonce" aria-label="Supprimer l’annonce">×</button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
