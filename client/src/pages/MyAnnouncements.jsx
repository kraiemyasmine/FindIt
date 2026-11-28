import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import AnnouncementCard from '../components/AnnouncementCard.jsx';
import LoginRequired from '../components/LoginRequired.jsx';

const TABS = [
  { key: 'all', label: 'Toutes' },
  { key: 'active', label: 'En cours' },
  { key: 'retrieved', label: 'Récupérées' }
];

export default function MyAnnouncements() {
  const { user, loading: authLoading } = useAuth();
  const { openAuth } = useOutletContext();
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    api.mine()
      .then((data) => { setItems(data); setError(''); })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user, reloadKey]);

  if (authLoading) return <section className="content-section"><p className="muted-text">Chargement…</p></section>;
  if (!user) return <LoginRequired onLogin={openAuth} text="Connecte-toi pour voir et gérer tes annonces." />;

  const retrievedCount = items.filter((i) => i.status === 'retrieved').length;
  const visible = items.filter((i) =>
    tab === 'all' ? true : tab === 'retrieved' ? i.status === 'retrieved' : i.status !== 'retrieved'
  );

  return (
    <section className="content-section">
      <div className="section-heading">
        <div>
          <span className="eyebrow">MON ESPACE</span>
          <h2>Mes annonces</h2>
          <p>{items.length} annonce{items.length > 1 ? 's' : ''} publiée{items.length > 1 ? 's' : ''},
            dont {retrievedCount} récupérée{retrievedCount > 1 ? 's' : ''}.</p>
        </div>
        <Link className="button button-primary" to="/publier">+ Nouvelle annonce</Link>
      </div>

      <div className="tabs tabs-inline">
        {TABS.map((t) => (
          <button key={t.key} type="button" className={tab === t.key ? 'active' : ''} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {error && <div className="form-message error" role="alert">{error}</div>}
      {loading && <p className="muted-text">Chargement…</p>}

      {!loading && visible.length > 0 && (
        <div className="announcement-grid">
          {visible.map((item) => (
            <AnnouncementCard key={item.id} item={item} isOwner
              onChanged={() => setReloadKey((k) => k + 1)} />
          ))}
        </div>
      )}

      {!loading && visible.length === 0 && !error && (
        <div className="empty-state">
          <span>📭</span>
          <h3>{items.length === 0 ? 'Tu n’as pas encore d’annonce' : 'Aucune annonce dans cet onglet'}</h3>
          <p>{items.length === 0 ? 'Publie ta première annonce pour aider la communauté.' : 'Change d’onglet pour voir les autres.'}</p>
          {items.length === 0 && <Link className="button button-primary" to="/publier">Publier une annonce</Link>}
        </div>
      )}
    </section>
  );
}
