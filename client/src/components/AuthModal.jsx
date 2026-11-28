import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthModal({ onClose }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') await login({ email: form.email, password: form.password });
      else await register(form);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Fermer">×</button>
        <div className="tabs">
          <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Connexion</button>
          <button className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Inscription</button>
        </div>
        <form className="announcement-form modal-form" onSubmit={handleSubmit} noValidate>
          {error && <div className="form-message error" role="alert">{error}</div>}
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-name">Nom</label>
              <input id="auth-name" value={form.name} onChange={set('name')} placeholder="Ton prénom et nom" />
            </div>
          )}
          <div className="field">
            <label htmlFor="auth-email">E-mail</label>
            <input id="auth-email" type="email" value={form.email} onChange={set('email')} placeholder="toi@universite.tn" />
          </div>
          <div className="field">
            <label htmlFor="auth-password">Mot de passe</label>
            <input id="auth-password" type="password" value={form.password} onChange={set('password')} placeholder="6 caractères minimum" />
          </div>
          <button className="button button-primary" type="submit" disabled={busy}>
            {busy ? '…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'}
          </button>
        </form>
      </div>
    </div>
  );
}
