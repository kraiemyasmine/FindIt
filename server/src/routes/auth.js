import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { validateRegistration } from '../validation.js';

const router = Router();

router.post('/register', (req, res) => {
  const { name = '', email = '', password = '' } = req.body || {};
  const errors = validateRegistration({ name, email, password });
  if (errors.length) return res.status(400).json({ errors });

  const cleanEmail = email.trim().toLowerCase();
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail)) {
    return res.status(409).json({ error: 'Un compte existe déjà avec cet e-mail.' });
  }
  const hash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare('INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)')
    .run(name.trim(), cleanEmail, hash, Date.now());
  const user = { id: info.lastInsertRowid, name: name.trim(), email: cleanEmail };
  res.status(201).json({ token: signToken(user), user });
});

router.post('/login', (req, res) => {
  const { email = '', password = '' } = req.body || {};
  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email.trim().toLowerCase());
  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: 'E-mail ou mot de passe incorrect.' });
  }
  const user = { id: row.id, name: row.name, email: row.email };
  res.json({ token: signToken(user), user });
});

router.get('/me', requireAuth, (req, res) => {
  const row = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(req.user.id);
  if (!row) return res.status(401).json({ error: 'Utilisateur introuvable.' });
  res.json({ user: row });
});

// Modifier son nom (renvoie un nouveau token, car le nom est dans le token)
router.patch('/me', requireAuth, (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  if (name.length < 2 || name.length > 60) {
    return res.status(400).json({ error: 'Le nom doit contenir entre 2 et 60 caractères.' });
  }
  db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, req.user.id);
  const user = db.prepare('SELECT id, name, email FROM users WHERE id = ?').get(req.user.id);
  res.json({ token: signToken(user), user });
});

// Changer son mot de passe
router.patch('/password', requireAuth, (req, res) => {
  const { currentPassword = '', newPassword = '' } = req.body || {};
  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!row || !bcrypt.compareSync(String(currentPassword), row.password_hash)) {
    return res.status(400).json({ error: 'Mot de passe actuel incorrect.' });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 6 caractères.' });
  }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(bcrypt.hashSync(String(newPassword), 10), req.user.id);
  res.json({ ok: true });
});

export default router;
