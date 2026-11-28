import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { CATEGORIES } from '../constants.js';
import { useAuth } from '../context/AuthContext.jsx';

const today = () => new Date().toISOString().slice(0, 10);
const emptyForm = () => ({
  title: '', type: 'lost', category: '', description: '', location: '', date: today(), contact: ''
});

export default function AnnouncementForm({ editing, onSaved, onCancel, onLoginClick }) {
  const { user } = useAuth();
  const [form, setForm] = useState(emptyForm());
  const [photo, setPhoto] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [message, setMessage] = useState(null); // { kind, text }
  const [busy, setBusy] = useState(false);

  // Quand on clique sur "modifier", on remplit le formulaire.
  useEffect(() => {
    if (editing) {
      const { title, type, category, description, location, date, contact } = editing;
      setForm({ title, type, category, description, location, date, contact: contact || '' });
    } else {
      setForm(emptyForm());
    }
    setPhoto(null);
    setRemovePhoto(false);
    setMessage(null);
  }, [editing]);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage(null);
    setBusy(true);
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    if (photo) body.append('photo', photo);
    if (removePhoto) body.append('removePhoto', 'true');
    try {
      const saved = editing ? await api.update(editing.id, body) : await api.create(body);
      onSaved(saved, editing ? 'Annonce modifiée avec succès.' : 'Annonce publiée avec succès.');
    } catch (err) {
      setMessage({ kind: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="ajouter" className="form-section">
      <div className="form-intro">
        <span className="eyebrow">UN PETIT GESTE QUI COMPTE</span>
        <h2>Publier une annonce</h2>
        <p>Donne assez de détails pour aider la communauté à identifier l'objet.</p>
        <div className="tip-card">
          <span>💡</span>
          <p><strong>Petit conseil</strong><br />Indique le lieu et la date où l'objet a été perdu ou trouvé.</p>
        </div>
      </div>

      {!user ? (
        <div className="announcement-form login-required">
          <h3>Connecte-toi pour publier</h3>
          <p>Un compte permet de modifier ou supprimer tes annonces plus tard.</p>
          <button className="button button-primary" onClick={onLoginClick}>Connexion / Inscription</button>
        </div>
      ) : (
        <form className="announcement-form" onSubmit={handleSubmit} noValidate>
          <div className="form-title-row">
            <h3>{editing ? 'Modifier l’annonce' : 'Nouvelle annonce'}</h3>
            <span className="required-note">* Champs obligatoires</span>
          </div>
          {message && <div className={`form-message ${message.kind}`} role="alert">{message.text}</div>}

          <div className="field">
            <label htmlFor="title">Nom de l'objet *</label>
            <input id="title" maxLength="70" placeholder="Ex. : Écouteurs sans fil" value={form.title} onChange={set('title')} />
            <small>70 caractères maximum.</small>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="type">Type d'annonce *</label>
              <select id="type" value={form.type} onChange={set('type')}>
                <option value="lost">J'ai perdu cet objet</option>
                <option value="found">J'ai trouvé cet objet</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="category">Catégorie *</label>
              <select id="category" value={form.category} onChange={set('category')}>
                <option value="">Choisir une catégorie</option>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="description">Description *</label>
            <textarea id="description" rows="3" maxLength="500" placeholder="Couleur, marque, détails distinctifs…"
              value={form.description} onChange={set('description')} />
            <small>500 caractères maximum.</small>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="location">Lieu *</label>
              <input id="location" maxLength="100" placeholder="Ex. : Bibliothèque, salle B12" value={form.location} onChange={set('location')} />
            </div>
            <div className="field">
              <label htmlFor="date">Date *</label>
              <input id="date" type="date" value={form.date} onChange={set('date')} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="contact">Contact (facultatif)</label>
            <input id="contact" maxLength="100" placeholder="E-mail étudiant ou autre moyen de contact" value={form.contact} onChange={set('contact')} />
            <small>Facultatif : les personnes intéressées peuvent t’écrire via la messagerie FindIt, sans afficher tes coordonnées.</small>
          </div>
          <div className="field">
            <label htmlFor="photo">Photo (facultatif)</label>
            <input id="photo" type="file" accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => setPhoto(e.target.files[0] || null)} />
            <small>JPG, PNG, WebP ou GIF — 3 Mo maximum.</small>
            {editing?.photoUrl && (
              <label className="inline-check">
                <input type="checkbox" checked={removePhoto} onChange={(e) => setRemovePhoto(e.target.checked)} />
                Supprimer la photo actuelle
              </label>
            )}
          </div>
          <div className="form-actions">
            {editing && <button type="button" className="button button-secondary" onClick={onCancel}>Annuler</button>}
            <button className="button button-primary" type="submit" disabled={busy}>
              {busy ? '…' : editing ? 'Enregistrer les modifications' : 'Publier l’annonce'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
