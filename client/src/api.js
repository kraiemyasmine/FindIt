// Toutes les requêtes vers le backend passent par ce fichier.
const TOKEN_KEY = 'findit.token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) =>
  token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY);

async function request(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload;
  if (form) {
    payload = form; // FormData : le navigateur gère le Content-Type
  } else if (body) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  const res = await fetch(`/api${path}`, { method, headers, body: payload });
  const data = await res.json().catch(() => ({}));
  // Session expirée : on oublie le token et on prévient l'application.
  if (res.status === 401 && token && !path.startsWith('/auth/login') && !path.startsWith('/auth/register')) {
    setToken(null);
    window.dispatchEvent(new Event('findit:unauthorized'));
  }
  if (!res.ok) {
    const error = new Error(data.errors?.join(' ') || data.error || 'Erreur serveur.');
    error.status = res.status;
    throw error;
  }
  return data;
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body }),
  login: (body) => request('/auth/login', { method: 'POST', body }),
  me: () => request('/auth/me'),
  updateProfile: (body) => request('/auth/me', { method: 'PATCH', body }),
  changePassword: (body) => request('/auth/password', { method: 'PATCH', body }),
  list: (filters) => {
    const params = new URLSearchParams(filters);
    return request(`/announcements?${params}`);
  },
  stats: () => request('/announcements/stats'),
  get: (id) => request(`/announcements/${id}`),
  mine: () => request('/announcements/mine'),
  create: (form) => request('/announcements', { method: 'POST', form }),
  update: (id, form) => request(`/announcements/${id}`, { method: 'PUT', form }),
  toggleStatus: (id) => request(`/announcements/${id}/status`, { method: 'PATCH' }),
  remove: (id) => request(`/announcements/${id}`, { method: 'DELETE' }),

  // Messagerie
  sendMessage: (body) => request('/messages', { method: 'POST', body }),
  conversations: () => request('/messages/conversations'),
  conversation: (announcementId, otherId) => request(`/messages/conversations/${announcementId}/${otherId}`),
  unreadCount: () => request('/messages/unread-count')
};
