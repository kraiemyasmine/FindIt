import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthPage() {
  const { user, loading, login, register } = useAuth();
  const location = useLocation();
  const from = location.state?.from || "/";
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) return <p className="muted-text">Chargement…</p>;
  // Déjà connecté (ou connexion réussie) : retour au site.
  if (user) return <Navigate to={from} replace />;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const switchMode = (next) => {
    setMode(next);
    setError("");
  };

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (mode === "register" && form.password !== form.confirm) {
      return setError("Les deux mots de passe ne correspondent pas.");
    }
    setBusy(true);
    try {
      if (mode === "login")
        await login({ email: form.email, password: form.password });
      else
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
        });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <Link className="brand" to="/">
          <span className="brand-mark">F</span>
          <span>FindIt</span>
        </Link>
        <div>
          <h1>Retrouvons ensemble ce qui s’est perdu sur le campus.</h1>
          <p>
            Un seul compte pour publier, chercher et échanger en toute
            simplicité.
          </p>
          <ul className="auth-points">
            <li>📌 Publie un objet perdu ou trouvé en 1 minute</li>
            <li>💬 Contacte l’auteur sans afficher tes coordonnées</li>
            <li>📂 Gère toutes tes annonces au même endroit</li>
          </ul>
        </div>
        <small>Projet pédagogique · FindIt</small>
      </aside>

      <main className="auth-main">
        <div className="auth-card">
          <Link className="brand auth-mobile-brand" to="/">
            <span className="brand-mark">F</span>
            <span>FindIt</span>
          </Link>
          <h2>
            {mode === "login" ? "Content de te revoir 👋" : "Créer un compte"}
          </h2>
          <p className="auth-subtitle">
            {mode === "login"
              ? "Connecte-toi pour continuer."
              : "Quelques secondes suffisent."}
          </p>

          {from !== "/" && (
            <div className="auth-hint">
              Connecte-toi pour accéder à cette page.
            </div>
          )}

          <div className="tabs">
            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => switchMode("login")}
            >
              Connexion
            </button>
            <button
              type="button"
              className={mode === "register" ? "active" : ""}
              onClick={() => switchMode("register")}
            >
              Inscription
            </button>
          </div>

          <form
            className="announcement-form auth-form"
            onSubmit={handleSubmit}
            noValidate
          >
            {error && (
              <div className="form-message error" role="alert">
                {error}
              </div>
            )}

            {mode === "register" && (
              <div className="field">
                <label htmlFor="auth-name">Nom complet</label>
                <input
                  id="auth-name"
                  value={form.name}
                  onChange={set("name")}
                  placeholder="Ton prénom et nom"
                  autoComplete="name"
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="auth-email">E-mail</label>
              <input
                id="auth-email"
                type="email"
                value={form.email}
                onChange={set("email")}
                placeholder="toi@universite.tn"
                autoComplete="email"
              />
            </div>
            <div className="field">
              <label htmlFor="auth-password">Mot de passe</label>
              <div className="password-row">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={set("password")}
                  placeholder="6 caractères minimum"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                />
                <button
                  type="button"
                  className="button button-secondary small"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Masquer" : "Afficher"}
                </button>
              </div>
            </div>
            {mode === "register" && (
              <div className="field">
                <label htmlFor="auth-confirm">Confirmer le mot de passe</label>
                <input
                  id="auth-confirm"
                  type={showPassword ? "text" : "password"}
                  value={form.confirm}
                  onChange={set("confirm")}
                  autoComplete="new-password"
                />
              </div>
            )}

            <button
              className="button button-primary"
              type="submit"
              disabled={busy}
            >
              {busy
                ? "…"
                : mode === "login"
                  ? "Se connecter"
                  : "Créer mon compte"}
            </button>
          </form>

          <p className="auth-switch">
            {mode === "login" ? "Pas encore de compte ? " : "Déjà un compte ? "}
            <button
              type="button"
              className="link-button"
              onClick={() =>
                switchMode(mode === "login" ? "register" : "login")
              }
            >
              {mode === "login" ? "Créer un compte" : "Se connecter"}
            </button>
          </p>
          <Link className="back-link" to="/">
            ← Continuer sans compte
          </Link>
        </div>
      </main>
    </div>
  );
}
