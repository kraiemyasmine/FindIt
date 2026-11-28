import { useEffect, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import AnnouncementForm from '../components/AnnouncementForm.jsx';

// Sert à la fois pour /publier (création) et /modifier/:id (modification).
export default function PublishPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { openAuth } = useOutletContext();
  const { user, loading: authLoading } = useAuth();
  const [editing, setEditing] = useState(null);
  const [ready, setReady] = useState(!id);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) { setEditing(null); setReady(true); setError(''); return; }
    setReady(false);
    api.get(id)
      .then((data) => { setEditing(data); setError(''); })
      .catch((err) => setError(err.message))
      .finally(() => setReady(true));
  }, [id]);

  if (authLoading || !ready) return <section className="content-section"><p className="muted-text">Chargement…</p></section>;

  if (error || (id && user && editing && editing.userId !== user.id)) {
    return (
      <section className="content-section">
        <div className="empty-state">
          <span>🚫</span>
          <h3>Modification impossible</h3>
          <p>{error || 'Tu ne peux modifier que tes propres annonces.'}</p>
          <Link className="button button-secondary" to="/">Retour aux annonces</Link>
        </div>
      </section>
    );
  }

  return (
    <AnnouncementForm
      editing={editing}
      onLoginClick={openAuth}
      onCancel={() => navigate(-1)}
      onSaved={(saved, text) => navigate(`/annonces/${saved.id}`, { state: { notice: text } })}
    />
  );
}
