import { Router } from 'express';
import multer from 'multer';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import db from '../db.js';
import { UPLOAD_DIR } from '../config.js';
import { requireAuth } from '../middleware/auth.js';
import { validateAnnouncement } from '../validation.js';

const router = Router();

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + EXT[file.mimetype])
  }),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, Boolean(EXT[file.mimetype]))
});

const BASE_SELECT = `
  SELECT a.*, u.name AS author_name
  FROM announcements a JOIN users u ON u.id = a.user_id`;

function toJson(row) {
  return {
    id: row.id,
    userId: row.user_id,
    authorName: row.author_name,
    title: row.title,
    type: row.type,
    category: row.category,
    description: row.description,
    location: row.location,
    date: row.date,
    contact: row.contact,
    photoUrl: row.photo ? `/uploads/${row.photo}` : null,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function removeFile(name) {
  if (name) fs.rm(path.join(UPLOAD_DIR, name), { force: true }, () => {});
}

function formData(body) {
  return {
    title: body.title,
    type: body.type,
    category: body.category,
    description: body.description,
    location: body.location,
    date: body.date,
    contact: body.contact
  };
}

// Statistiques pour les cartes de la page d'accueil
router.get('/stats', (req, res) => {
  const row = db
    .prepare(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(status = 'lost'), 0) AS lost,
              COALESCE(SUM(status = 'found'), 0) AS found,
              COALESCE(SUM(status = 'retrieved'), 0) AS retrieved
       FROM announcements`
    )
    .get();
  res.json(row);
});

// Liste + recherche + filtres : GET /api/announcements?q=&type=&category=&status=
router.get('/', (req, res) => {
  const { q = '', type = 'all', category = 'all', status = 'all' } = req.query;
  const where = [];
  const params = [];
  if (q.trim()) {
    where.push(`(a.title || ' ' || a.description || ' ' || a.location || ' ' || a.category) LIKE ?`);
    params.push(`%${q.trim()}%`);
  }
  if (type !== 'all') { where.push('a.type = ?'); params.push(type); }
  if (category !== 'all') { where.push('a.category = ?'); params.push(category); }
  if (status !== 'all') { where.push('a.status = ?'); params.push(status); }

  const sql = `${BASE_SELECT} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY a.created_at DESC`;
  res.json(db.prepare(sql).all(...params).map(toJson));
});

// Annonces de l'utilisateur connecté (doit rester AVANT la route '/:id')
router.get('/mine', requireAuth, (req, res) => {
  const rows = db
    .prepare(`${BASE_SELECT} WHERE a.user_id = ? ORDER BY a.created_at DESC`)
    .all(req.user.id);
  res.json(rows.map(toJson));
});

router.get('/:id', (req, res) => {
  const row = db.prepare(`${BASE_SELECT} WHERE a.id = ?`).get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Annonce introuvable.' });
  res.json(toJson(row));
});

router.post('/', requireAuth, upload.single('photo'), (req, res) => {
  const data = formData(req.body);
  const errors = validateAnnouncement(data);
  if (errors.length) {
    removeFile(req.file?.filename);
    return res.status(400).json({ errors });
  }
  const now = Date.now();
  const info = db
    .prepare(
      `INSERT INTO announcements
       (user_id, title, type, category, description, location, date, contact, photo, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.user.id, data.title.trim(), data.type, data.category, data.description.trim(),
      data.location.trim(), data.date, (data.contact || '').trim(),
      req.file?.filename ?? null, data.type, now, now
    );
  const row = db.prepare(`${BASE_SELECT} WHERE a.id = ?`).get(info.lastInsertRowid);
  res.status(201).json(toJson(row));
});

router.put('/:id', requireAuth, upload.single('photo'), (req, res) => {
  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(req.params.id);
  if (!existing) {
    removeFile(req.file?.filename);
    return res.status(404).json({ error: 'Annonce introuvable.' });
  }
  if (existing.user_id !== req.user.id) {
    removeFile(req.file?.filename);
    return res.status(403).json({ error: 'Tu ne peux modifier que tes propres annonces.' });
  }
  const data = formData(req.body);
  const errors = validateAnnouncement(data);
  if (errors.length) {
    removeFile(req.file?.filename);
    return res.status(400).json({ errors });
  }

  let photo = existing.photo;
  if (req.file) {
    removeFile(existing.photo);
    photo = req.file.filename;
  } else if (req.body.removePhoto === 'true') {
    removeFile(existing.photo);
    photo = null;
  }
  // Si le type change, le statut suit, sauf si l'objet est déjà récupéré.
  const status = existing.status === 'retrieved' ? 'retrieved' : data.type;

  db.prepare(
    `UPDATE announcements SET title=?, type=?, category=?, description=?, location=?, date=?,
     contact=?, photo=?, status=?, updated_at=? WHERE id=?`
  ).run(
    data.title.trim(), data.type, data.category, data.description.trim(), data.location.trim(),
    data.date, (data.contact || '').trim(), photo, status, Date.now(), existing.id
  );
  res.json(toJson(db.prepare(`${BASE_SELECT} WHERE a.id = ?`).get(existing.id)));
});

// Bascule "récupéré" / "non récupéré"
router.patch('/:id/status', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Annonce introuvable.' });
  if (existing.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Action réservée à l’auteur de l’annonce.' });
  }
  const status = existing.status === 'retrieved' ? existing.type : 'retrieved';
  db.prepare('UPDATE announcements SET status = ?, updated_at = ? WHERE id = ?').run(status, Date.now(), existing.id);
  res.json(toJson(db.prepare(`${BASE_SELECT} WHERE a.id = ?`).get(existing.id)));
});

router.delete('/:id', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Annonce introuvable.' });
  if (existing.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Tu ne peux supprimer que tes propres annonces.' });
  }
  db.prepare('DELETE FROM announcements WHERE id = ?').run(existing.id);
  removeFile(existing.photo);
  res.status(204).end();
});

export default router;
