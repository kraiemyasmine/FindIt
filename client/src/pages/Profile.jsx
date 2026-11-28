import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import LoginRequired from '../components/LoginRequired.jsx';

export default function Profile() {
  const { user, loading, updateProfile, changePassword } = useAuth();
  const { openAuth } = useOutletContext();
  const [name, setName] = useState(user?.name || '');
  const [nameMsg, setNameMsg] = useState(null);
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '' });
  const [pwdMsg, setPwdMsg] = useState(null);

  // Le nom n'est connu qu'une fois la session vérifiée (rechargement de la page).
  useEffect(() => { if (user?.name) setName(user.name); }, [user?.name]);

  if (loading) return <section className="content-section"><p className="muted-text">Chargement…</p></section>;
  if (!user) return <LoginRequired onLogin={openAuth} text="Connecte-toi pour gérer ton profil." />;

  async function saveName(e) {
    e.preventDefault();
    setNameMsg(null);
    try {
      await updateProfile({ name });
      setNameMsg({ kind: 'success', text: 'Nom mis à jour.' });
    } catch (err) {
      setNameMsg({ kind: 'error', text: err.message });
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    setPwdMsg(null);
    try {
      await changePassword(pwd);
      setPwd({ currentPassword: '', newPassword: '' });
      setPwdMsg({ kind: 'success', text: 'Mot de passe modifié.' });
    } catch (err) {
      setPwdMsg({ kind: 'error', text: err.message });
    }
  }

  return (
    <section className="content-section narrow">
      <div className="section-heading">
        <div>
          <span className="eyebrow">MON COMPTE</span>
          <h2>Mon profil</h2>
          <p>{user.email}</p>
        </div>
      </div>

      <form className="announcement-form" onSubmit={saveName} noValidate>
        <h3>Informations</h3>
        {nameMsg && <div className={`form-message ${nameMsg.kind}`} role="alert">{nameMsg.text}</div>}
        <div className="field">
          <label htmlFor="profile-name">Nom affiché</label>
          <input id="profile-name" value={name} maxLength="60" onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="form-actions">
          <button className="button button-primary" type="submit">Enregistrer</button>
        </div>
      </form>

      <form className="announcement-form" onSubmit={savePassword} noValidate>
        <h3>Changer le mot de passe</h3>
        {pwdMsg && <div className={`form-message ${pwdMsg.kind}`} role="alert">{pwdMsg.text}</div>}
        <div className="field">
          <label htmlFor="current-password">Mot de passe actuel</label>
          <input id="current-password" type="password" value={pwd.currentPassword}
            onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} />
        </div>
        <div className="field">
          <label htmlFor="new-password">Nouveau mot de passe</label>
          <input id="new-password" type="password" value={pwd.newPassword} placeholder="6 caractères minimum"
            onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} />
        </div>
        <div className="form-actions">
          <button className="button button-primary" type="submit">Modifier le mot de passe</button>
        </div>
      </form>
    </section>
  );
}
