// Données de démonstration : npm run seed   (npm run seed -- --reset pour repartir de zéro)
import bcrypt from 'bcryptjs';
import db from './db.js';

const reset = process.argv.includes('--reset');
const PASSWORD = 'demo1234';
const DEMO_USERS = [
  { name: 'Amine Ben Salah', email: 'amine@demo.tn' },
  { name: 'Sarra Trabelsi', email: 'sarra@demo.tn' },
  { name: 'Youssef Gharbi', email: 'youssef@demo.tn' }
];

if (reset) {
  db.prepare("DELETE FROM users WHERE email LIKE '%@demo.tn'").run(); // supprime aussi leurs annonces et messages
  console.log('Données de démonstration supprimées.');
}

if (db.prepare('SELECT id FROM users WHERE email = ?').get(DEMO_USERS[0].email)) {
  console.log('Les données de démonstration existent déjà. Utilise « npm run seed -- --reset » pour les recréer.');
  process.exit(0);
}

const DAY = 86400000;
const now = Date.now();
const dateOf = (daysAgo) => new Date(now - daysAgo * DAY).toISOString().slice(0, 10);

const insertUser = db.prepare('INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)');
const hash = bcrypt.hashSync(PASSWORD, 10);
const ids = DEMO_USERS.map((u) => Number(insertUser.run(u.name, u.email, hash, now - 10 * DAY).lastInsertRowid));
const [amine, sarra, youssef] = ids;

const insertAnn = db.prepare(
  `INSERT INTO announcements
   (user_id, title, type, category, description, location, date, contact, photo, status, created_at, updated_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, '', NULL, ?, ?, ?)`
);
const announcements = [
  [amine, 'Écouteurs sans fil blancs', 'lost', 'Électronique', 'Petits écouteurs blancs dans leur boîtier, une rayure sur le couvercle.', 'Bibliothèque universitaire', 0, 'lost'],
  [sarra, 'Trousseau de clés', 'found', 'Clés', 'Trousseau avec deux clés et un porte-clés bleu en forme de poisson.', 'Cafétéria', 1, 'found'],
  [youssef, 'Sac à dos noir', 'lost', 'Sacs', 'Sac à dos noir Eastpak avec un cahier de maths à l’intérieur.', 'Amphi B', 1, 'lost'],
  [sarra, 'Carte d’étudiant', 'found', 'Documents', 'Carte d’étudiant trouvée près des distributeurs. Le nom commence par M.', 'Hall principal', 2, 'found'],
  [amine, 'Veste en jean', 'lost', 'Vêtements', 'Veste en jean bleu clair, taille M, oubliée après le cours du soir.', 'Salle C12', 3, 'lost'],
  [youssef, 'Lunettes de soleil', 'found', 'Accessoires', 'Lunettes noires avec étui rigide gris.', 'Parking', 4, 'retrieved'],
  [amine, 'Calculatrice scientifique', 'lost', 'Électronique', 'Casio fx-991 avec initiales « A.B. » au dos.', 'Amphi A', 5, 'lost'],
  [sarra, 'Bouteille isotherme verte', 'found', 'Autre', 'Bouteille verte avec autocollants, trouvée dans le couloir du bloc B.', 'Bloc B', 6, 'found']
];
const annIds = announcements.map(([uid, title, type, category, desc, loc, ago, status]) =>
  Number(insertAnn.run(uid, title, type, category, desc, loc, dateOf(ago), status, now - ago * DAY, now - ago * DAY).lastInsertRowid));

// Une conversation d'exemple : Amine écrit à Sarra à propos du trousseau
const insertMsg = db.prepare('INSERT INTO messages (announcement_id, sender_id, recipient_id, body, created_at, read_at) VALUES (?, ?, ?, ?, ?, ?)');
const keysId = annIds[1];
insertMsg.run(keysId, amine, sarra, 'Bonjour, je crois que ce sont mes clés. Le porte-clés est bien un poisson bleu ?', now - 3600000, now - 3000000);
insertMsg.run(keysId, sarra, amine, 'Oui ! Il y a aussi une petite clé plate. On peut se retrouver à la cafétéria demain à 10h ?', now - 1800000, null);

console.log('Données de démonstration créées.');
console.log(`Comptes : ${DEMO_USERS.map((u) => u.email).join(', ')}  —  mot de passe : ${PASSWORD}`);
