// Tests d'intégration de l'API : lance le vrai serveur sur une base temporaire.
// Utilisation : cd backend && npm test
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORT = 5099;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

let proc;
let dataDir;

async function call(route, { method = 'GET', token, json, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  let body;
  if (json) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(json); }
  if (form) body = form;
  const res = await fetch(`${ORIGIN}/api${route}`, { method, headers, body });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

function announcementForm(overrides = {}, withPhoto = false) {
  const values = {
    title: 'Trousseau de clés', type: 'found', category: 'Clés',
    description: 'Deux clés et un porte-clés bleu', location: 'Cafétéria',
    date: '2026-11-28', contact: '', ...overrides
  };
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) form.append(key, value);
  if (withPhoto) form.append('photo', new Blob([PNG], { type: 'image/png' }), 'test.png');
  return form;
}

async function register(name, email) {
  const { status, data } = await call('/auth/register', { method: 'POST', json: { name, email, password: 'secret123' } });
  assert.equal(status, 201);
  return { token: data.token, user: data.user };
}

before(async () => {
  dataDir = mkdtempSync(path.join(tmpdir(), 'findit-test-'));
  proc = spawn(process.execPath, ['src/index.js'], {
    cwd: serverDir,
    env: { ...process.env, PORT: String(PORT), DATA_DIR: dataDir, JWT_SECRET: 'test-secret' },
    stdio: 'ignore'
  });
  for (let i = 0; i < 80; i += 1) {
    try { if ((await fetch(`${ORIGIN}/api/health`)).ok) return; } catch { /* serveur pas encore prêt */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('Le serveur n’a pas démarré.');
});

after(async () => {
  await new Promise((resolve) => { proc.once('exit', resolve); proc.kill(); });
  try { rmSync(dataDir, { recursive: true, force: true }); } catch { /* fichier encore verrouillé sous Windows : sans importance */ }
});

describe('Authentification', () => {
  let alice;

  it('refuse une inscription invalide', async () => {
    const { status } = await call('/auth/register', { method: 'POST', json: { name: 'A', email: 'pas-un-email', password: '123' } });
    assert.equal(status, 400);
  });

  it('inscrit un utilisateur et refuse un e-mail déjà utilisé', async () => {
    alice = await register('Alice Test', 'alice@test.tn');
    assert.ok(alice.token);
    const { status } = await call('/auth/register', { method: 'POST', json: { name: 'Alice 2', email: 'ALICE@test.tn', password: 'secret123' } });
    assert.equal(status, 409);
  });

  it('refuse un mauvais mot de passe et accepte le bon', async () => {
    const bad = await call('/auth/login', { method: 'POST', json: { email: 'alice@test.tn', password: 'faux' } });
    assert.equal(bad.status, 401);
    const good = await call('/auth/login', { method: 'POST', json: { email: 'alice@test.tn', password: 'secret123' } });
    assert.equal(good.status, 200);
  });

  it('protège /auth/me', async () => {
    assert.equal((await call('/auth/me')).status, 401);
    const { status, data } = await call('/auth/me', { token: alice.token });
    assert.equal(status, 200);
    assert.equal(data.user.email, 'alice@test.tn');
  });

  it('modifie le nom et le mot de passe', async () => {
    const rename = await call('/auth/me', { method: 'PATCH', token: alice.token, json: { name: 'Alice Renommée' } });
    assert.equal(rename.status, 200);
    assert.equal(rename.data.user.name, 'Alice Renommée');

    const wrong = await call('/auth/password', { method: 'PATCH', token: alice.token, json: { currentPassword: 'faux', newPassword: 'nouveau123' } });
    assert.equal(wrong.status, 400);
    const ok = await call('/auth/password', { method: 'PATCH', token: alice.token, json: { currentPassword: 'secret123', newPassword: 'nouveau123' } });
    assert.equal(ok.status, 200);
    const login = await call('/auth/login', { method: 'POST', json: { email: 'alice@test.tn', password: 'nouveau123' } });
    assert.equal(login.status, 200);
  });
});

describe('Annonces', () => {
  let owner;
  let other;
  let annId;

  before(async () => {
    owner = await register('Propriétaire', 'owner@test.tn');
    other = await register('Autre', 'other@test.tn');
  });

  it('exige une connexion pour publier', async () => {
    const { status } = await call('/announcements', { method: 'POST', form: announcementForm() });
    assert.equal(status, 401);
  });

  it('refuse une annonce invalide', async () => {
    const { status, data } = await call('/announcements', { method: 'POST', token: owner.token, form: announcementForm({ title: 'X', category: 'Inconnue' }) });
    assert.equal(status, 400);
    assert.ok(Array.isArray(data.errors) && data.errors.length >= 2);
  });

  it('crée une annonce avec une photo', async () => {
    const { status, data } = await call('/announcements', { method: 'POST', token: owner.token, form: announcementForm({}, true) });
    assert.equal(status, 201);
    assert.equal(data.status, 'found');
    assert.equal(data.authorName, 'Propriétaire');
    assert.match(data.photoUrl, /^\/uploads\/.+\.png$/);
    annId = data.id;
    const photo = await fetch(`${ORIGIN}${data.photoUrl}`);
    assert.equal(photo.status, 200);
  });

  it('liste, recherche et filtre', async () => {
    await call('/announcements', { method: 'POST', token: other.token, form: announcementForm({ title: 'Sac à dos noir', type: 'lost', category: 'Sacs', description: 'Sac Eastpak', location: 'Amphi B' }) });
    const all = await call('/announcements');
    assert.equal(all.data.length, 2);
    assert.equal((await call('/announcements?type=lost')).data.length, 1);
    assert.equal((await call('/announcements?q=eastpak')).data.length, 1);
    assert.equal((await call('/announcements?category=Clés&status=found')).data.length, 1);
    assert.equal((await call('/announcements?q=introuvable')).data.length, 0);
  });

  it('renvoie le détail et un 404 pour une annonce inconnue', async () => {
    assert.equal((await call(`/announcements/${annId}`)).status, 200);
    assert.equal((await call('/announcements/99999')).status, 404);
  });

  it('interdit à un autre utilisateur de modifier, supprimer ou changer le statut', async () => {
    assert.equal((await call(`/announcements/${annId}`, { method: 'PUT', token: other.token, form: announcementForm() })).status, 403);
    assert.equal((await call(`/announcements/${annId}/status`, { method: 'PATCH', token: other.token })).status, 403);
    assert.equal((await call(`/announcements/${annId}`, { method: 'DELETE', token: other.token })).status, 403);
  });

  it('permet à l’auteur de modifier et de basculer « récupéré »', async () => {
    const edit = await call(`/announcements/${annId}`, { method: 'PUT', token: owner.token, form: announcementForm({ title: 'Clés retrouvées' }) });
    assert.equal(edit.status, 200);
    assert.equal(edit.data.title, 'Clés retrouvées');
    const retrieved = await call(`/announcements/${annId}/status`, { method: 'PATCH', token: owner.token });
    assert.equal(retrieved.data.status, 'retrieved');
    const back = await call(`/announcements/${annId}/status`, { method: 'PATCH', token: owner.token });
    assert.equal(back.data.status, 'found');
  });

  it('renvoie uniquement mes annonces sur /mine et des statistiques cohérentes', async () => {
    const mine = await call('/announcements/mine', { token: owner.token });
    assert.equal(mine.data.length, 1);
    assert.equal((await call('/announcements/mine')).status, 401);
    const stats = await call('/announcements/stats');
    assert.equal(stats.data.total, 2);
    assert.equal(stats.data.found, 1);
    assert.equal(stats.data.lost, 1);
  });

  it('supprime l’annonce', async () => {
    assert.equal((await call(`/announcements/${annId}`, { method: 'DELETE', token: owner.token })).status, 204);
    assert.equal((await call(`/announcements/${annId}`)).status, 404);
  });
});

describe('Messagerie', () => {
  let owner;
  let guest;
  let outsider;
  let annId;

  before(async () => {
    owner = await register('Auteur Msg', 'author@test.tn');
    guest = await register('Visiteur Msg', 'guest@test.tn');
    outsider = await register('Curieux Msg', 'outsider@test.tn');
    const created = await call('/announcements', { method: 'POST', token: owner.token, form: announcementForm({ title: 'Carte étudiant', category: 'Documents' }) });
    annId = created.data.id;
  });

  it('exige une connexion', async () => {
    assert.equal((await call('/messages/conversations')).status, 401);
  });

  it('refuse un message vide ou trop long', async () => {
    assert.equal((await call('/messages', { method: 'POST', token: guest.token, json: { announcementId: annId, body: '   ' } })).status, 400);
    assert.equal((await call('/messages', { method: 'POST', token: guest.token, json: { announcementId: annId, body: 'x'.repeat(1001) } })).status, 400);
  });

  it('interdit à l’auteur d’écrire en premier', async () => {
    const { status } = await call('/messages', { method: 'POST', token: owner.token, json: { announcementId: annId, body: 'Salut', toUserId: guest.user.id } });
    assert.equal(status, 400);
  });

  it('gère une conversation complète avec messages non lus', async () => {
    const sent = await call('/messages', { method: 'POST', token: guest.token, json: { announcementId: annId, body: 'Bonjour, c’est ma carte.' } });
    assert.equal(sent.status, 201);

    assert.equal((await call('/messages/unread-count', { token: owner.token })).data.count, 1);
    const inbox = await call('/messages/conversations', { token: owner.token });
    assert.equal(inbox.data.length, 1);
    assert.equal(inbox.data[0].unread, 1);
    assert.equal(inbox.data[0].otherName, 'Visiteur Msg');

    const thread = await call(`/messages/conversations/${annId}/${guest.user.id}`, { token: owner.token });
    assert.equal(thread.data.messages.length, 1);
    assert.equal(thread.data.messages[0].fromMe, false);
    assert.equal((await call('/messages/unread-count', { token: owner.token })).data.count, 0);

    const reply = await call('/messages', { method: 'POST', token: owner.token, json: { announcementId: annId, body: 'Quel est le nom ?', toUserId: guest.user.id } });
    assert.equal(reply.status, 201);
    const guestThread = await call(`/messages/conversations/${annId}/${owner.user.id}`, { token: guest.token });
    assert.equal(guestThread.data.messages.length, 2);
    assert.equal(guestThread.data.messages[1].fromMe, false);
  });

  it('cache la conversation aux autres utilisateurs', async () => {
    const thread = await call(`/messages/conversations/${annId}/${guest.user.id}`, { token: outsider.token });
    assert.equal(thread.status, 200);
    assert.equal(thread.data.messages.length, 0);
    assert.equal((await call('/messages/conversations', { token: outsider.token })).data.length, 0);
  });

  it('supprime les messages avec l’annonce', async () => {
    assert.equal((await call(`/announcements/${annId}`, { method: 'DELETE', token: owner.token })).status, 204);
    assert.equal((await call('/messages/conversations', { token: owner.token })).data.length, 0);
  });
});
