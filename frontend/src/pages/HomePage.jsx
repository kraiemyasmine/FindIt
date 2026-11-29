import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import Hero from '../components/Hero.jsx';
import Stats from '../components/Stats.jsx';
import Filters from '../components/Filters.jsx';
import AnnouncementCard from '../components/AnnouncementCard.jsx';

const defaultFilters = { q: '', type: 'all', category: 'all', status: 'all' };

export default function HomePage() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [stats, setStats] = useState({ total: 0, lost: 0, found: 0, retrieved: 0 });
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  // Recharge la liste quand un filtre change (petit délai pour la recherche).
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const [list, summary] = await Promise.all([api.list(filters), api.stats()]);
        if (cancelled) return;
        setAnnouncements(list);
        setStats(summary);
        setError('');
      } catch (err) {
        if (!cancelled) setError('Impossible de charger les annonces : ' + err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [filters, reloadKey]);

  return (
    <>
      <Hero />
      <Stats stats={stats} />
      <section className="content-section" id="annonces">
        <div className="section-heading">
          <div>
            <span className="eyebrow">LE TABLEAU DU CAMPUS</span>
            <h2>Les annonces récentes</h2>
            <p>Explore les annonces et aide un objet à retrouver son propriétaire.</p>
          </div>
          <Link className="button button-primary" to="/publier">+ Nouvelle annonce</Link>
        </div>

        <Filters filters={filters} onChange={setFilters} />

        {error && <div className="form-message error" role="alert">{error}</div>}
        {loading && <p className="muted-text">Chargement…</p>}

        {!loading && announcements.length > 0 && (
          <div className="announcement-grid" aria-live="polite">
            {announcements.map((item) => (
              <AnnouncementCard key={item.id} item={item} isOwner={user?.id === item.userId}
                onChanged={() => setReloadKey((k) => k + 1)} />
            ))}
          </div>
        )}

        {!loading && announcements.length === 0 && !error && (
          <div className="empty-state">
            <span>🧭</span>
            <h3>Aucune annonce trouvée</h3>
            <p>Essaie un autre filtre ou publie la première annonce.</p>
            <Link className="button button-secondary" to="/publier">Créer une annonce</Link>
          </div>
        )}
      </section>
    </>
  );
}
