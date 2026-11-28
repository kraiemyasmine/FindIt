import { CATEGORIES } from '../constants.js';

export default function Filters({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  return (
    <div className="filters">
      <label className="search-box">
        <span aria-hidden="true">⌕</span>
        <input type="search" placeholder="Rechercher un objet, un lieu…" aria-label="Rechercher une annonce"
          value={filters.q} onChange={set('q')} />
      </label>
      <select aria-label="Type d'annonce" value={filters.type} onChange={set('type')}>
        <option value="all">Tous les types</option>
        <option value="lost">Objets perdus</option>
        <option value="found">Objets trouvés</option>
      </select>
      <select aria-label="Catégorie" value={filters.category} onChange={set('category')}>
        <option value="all">Toutes les catégories</option>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <select aria-label="Statut" value={filters.status} onChange={set('status')}>
        <option value="all">Tous les statuts</option>
        <option value="lost">Perdu</option>
        <option value="found">Trouvé</option>
        <option value="retrieved">Récupéré</option>
      </select>
    </div>
  );
}
