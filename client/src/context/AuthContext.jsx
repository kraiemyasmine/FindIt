import { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  // Au chargement, on vérifie le token sauvegardé.
  useEffect(() => {
    if (!getToken()) return;
    api.me()
      .then((data) => setUser(data.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  // Si le serveur répond « non connecté » (token expiré), on déconnecte l'utilisateur.
  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('findit:unauthorized', onUnauthorized);
    return () => window.removeEventListener('findit:unauthorized', onUnauthorized);
  }, []);

  async function authenticate(call, body) {
    const data = await call(body);
    setToken(data.token);
    setUser(data.user);
  }

  const value = {
    user,
    loading,
    login: (body) => authenticate(api.login, body),
    register: (body) => authenticate(api.register, body),
    updateProfile: (body) => authenticate(api.updateProfile, body),
    changePassword: (body) => api.changePassword(body),
    logout: () => { setToken(null); setUser(null); }
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
