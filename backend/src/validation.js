// Même logique que la validation du front d'origine, maintenant côté serveur.
export const ALLOWED_TYPES = ['lost', 'found'];
export const ALLOWED_CATEGORIES = ['Électronique', 'Clés', 'Sacs', 'Documents', 'Vêtements', 'Accessoires', 'Autre'];

export function validateAnnouncement(data) {
  const errors = [];
  const title = (data.title || '').trim();
  const description = (data.description || '').trim();
  const location = (data.location || '').trim();
  const contact = (data.contact || '').trim();

  if (title.length < 2) errors.push('Le nom de l’objet doit contenir au moins 2 caractères.');
  if (title.length > 70) errors.push('Le nom ne doit pas dépasser 70 caractères.');
  if (!ALLOWED_TYPES.includes(data.type)) errors.push('Choisis un type d’annonce valide.');
  if (!ALLOWED_CATEGORIES.includes(data.category)) errors.push('Choisis une catégorie valide.');
  if (description.length < 5) errors.push('La description doit contenir au moins 5 caractères.');
  if (description.length > 500) errors.push('La description ne doit pas dépasser 500 caractères.');
  if (location.length < 2) errors.push('Le lieu doit contenir au moins 2 caractères.');
  if (location.length > 100) errors.push('Le lieu ne doit pas dépasser 100 caractères.');
  if (!data.date || !/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(Date.parse(data.date))) {
    errors.push('Choisis une date valide.');
  }
  if (contact.length > 100) errors.push('Le contact ne doit pas dépasser 100 caractères.');
  return errors;
}

export function validateRegistration({ name, email, password }) {
  const errors = [];
  if (!name || name.trim().length < 2 || name.trim().length > 60) errors.push('Le nom doit contenir entre 2 et 60 caractères.');
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Adresse e-mail invalide.');
  if (!password || password.length < 6) errors.push('Le mot de passe doit contenir au moins 6 caractères.');
  return errors;
}
