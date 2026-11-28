import { Router } from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth); // toute la messagerie est réservée aux utilisateurs connectés

const MAX_LENGTH = 1000;

// Envoyer un message.
// - Un visiteur écrit à l'auteur de l'annonce.
// - L'auteur répond à quelqu'un qui lui a déjà écrit (toUserId obligatoire).
router.post('/', (req, res) => {
  const announcementId = Number(req.body?.announcementId);
  const body = String(req.body?.body ?? '').trim();
  if (!Number.isInteger(announcementId)) return res.status(400).json({ error: 'Annonce invalide.' });
  if (body.length < 1) return res.status(400).json({ error: 'Le message est vide.' });
  if (body.length > MAX_LENGTH) return res.status(400).json({ error: `Le message ne doit pas dépasser ${MAX_LENGTH} caractères.` });

  const announcement = db.prepare('SELECT id, user_id FROM announcements WHERE id = ?').get(announcementId);
  if (!announcement) return res.status(404).json({ error: 'Annonce introuvable.' });

  let recipientId;
  if (announcement.user_id === req.user.id) {
    recipientId = Number(req.body?.toUserId);
    if (!Number.isInteger(recipientId)) return res.status(400).json({ error: 'Destinataire manquant.' });
    const alreadyWroteToMe = db
      .prepare('SELECT 1 AS ok FROM messages WHERE announcement_id = ? AND sender_id = ? AND recipient_id = ? LIMIT 1')
      .get(announcement.id, recipientId, req.user.id);
    if (!alreadyWroteToMe) {
      return res.status(400).json({ error: 'Tu ne peux répondre qu’à une personne qui t’a écrit.' });
    }
  } else {
    recipientId = announcement.user_id;
  }

  const now = Date.now();
  const info = db
    .prepare('INSERT INTO messages (announcement_id, sender_id, recipient_id, body, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(announcement.id, req.user.id, recipientId, body, now);
  res.status(201).json({ id: info.lastInsertRowid, announcementId: announcement.id, recipientId, body, createdAt: now });
});

// Nombre de messages non lus (pastille dans la barre du haut)
router.get('/unread-count', (req, res) => {
  const row = db
    .prepare('SELECT COUNT(*) AS count FROM messages WHERE recipient_id = ? AND read_at IS NULL')
    .get(req.user.id);
  res.json({ count: row.count });
});

// Boîte de réception : une conversation = une annonce + une autre personne
router.get('/conversations', (req, res) => {
  const me = req.user.id;
  const rows = db
    .prepare(
      `SELECT m.*, a.title AS announcement_title, s.name AS sender_name, r.name AS recipient_name
       FROM messages m
       JOIN announcements a ON a.id = m.announcement_id
       JOIN users s ON s.id = m.sender_id
       JOIN users r ON r.id = m.recipient_id
       WHERE m.sender_id = ? OR m.recipient_id = ?
       ORDER BY m.created_at ASC, m.id ASC`
    )
    .all(me, me);

  const conversations = new Map();
  for (const m of rows) {
    const fromMe = m.sender_id === me;
    const otherId = fromMe ? m.recipient_id : m.sender_id;
    const key = `${m.announcement_id}:${otherId}`;
    const conv = conversations.get(key) ?? {
      announcementId: m.announcement_id,
      announcementTitle: m.announcement_title,
      otherId,
      otherName: fromMe ? m.recipient_name : m.sender_name,
      lastMessage: '',
      lastAt: 0,
      lastFromMe: false,
      unread: 0
    };
    conv.lastMessage = m.body;
    conv.lastAt = m.created_at;
    conv.lastFromMe = fromMe;
    if (m.recipient_id === me && m.read_at === null) conv.unread += 1;
    conversations.set(key, conv);
  }
  res.json([...conversations.values()].sort((a, b) => b.lastAt - a.lastAt));
});

// Une conversation (et marque les messages reçus comme lus)
router.get('/conversations/:announcementId/:otherId', (req, res) => {
  const me = req.user.id;
  const announcementId = Number(req.params.announcementId);
  const otherId = Number(req.params.otherId);
  if (!Number.isInteger(announcementId) || !Number.isInteger(otherId) || otherId === me) {
    return res.status(400).json({ error: 'Conversation invalide.' });
  }

  const announcement = db.prepare('SELECT id, title, user_id FROM announcements WHERE id = ?').get(announcementId);
  const other = db.prepare('SELECT id, name FROM users WHERE id = ?').get(otherId);
  if (!announcement || !other) return res.status(404).json({ error: 'Conversation introuvable.' });

  const rows = db
    .prepare(
      `SELECT id, sender_id, body, created_at FROM messages
       WHERE announcement_id = ?
         AND ((sender_id = ? AND recipient_id = ?) OR (sender_id = ? AND recipient_id = ?))
       ORDER BY created_at ASC, id ASC`
    )
    .all(announcementId, me, otherId, otherId, me);

  db.prepare(
    `UPDATE messages SET read_at = ?
     WHERE announcement_id = ? AND sender_id = ? AND recipient_id = ? AND read_at IS NULL`
  ).run(Date.now(), announcementId, otherId, me);

  res.json({
    announcement: { id: announcement.id, title: announcement.title, ownerId: announcement.user_id },
    other: { id: other.id, name: other.name },
    messages: rows.map((m) => ({ id: m.id, body: m.body, createdAt: m.created_at, fromMe: m.sender_id === me }))
  });
});

export default router;
