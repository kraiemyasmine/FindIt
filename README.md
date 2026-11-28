# FindIt — Objets perdus & trouvés (React + Express + SQLite)

Application web de gestion des objets perdus et trouvés sur le campus.

## Stack
- **Frontend** : React 18 + Vite (`client/`)
- **Backend** : Node.js + Express (`server/`), API REST
- **Base de données** : SQLite (fichier `server/data/findit.db`, créé automatiquement)
- **Auth** : JWT + mots de passe hashés (bcrypt)
- **DevOps** : Docker, Docker Compose, Jenkins

## Lancer en développement
Il faut deux terminaux.

```bash
# Terminal 1 : backend (http://localhost:5000)
cd server
npm install
npm run dev

# Terminal 2 : frontend (http://localhost:5173)
cd client
npm install
npm run dev
```
Ouvre http://localhost:5173.

## Lancer avec Docker
```bash
docker compose up --build
```
Ouvre http://localhost:8080.

## Données de démonstration et tests
```bash
cd server
npm run seed            # crée 3 comptes (@demo.tn, mot de passe demo1234), 8 annonces, 1 conversation
npm run seed -- --reset # supprime puis recrée les données de démonstration
npm test                # tests automatiques de l'API (base temporaire)
```
Plan de test manuel : `docs/TESTING.md` · Script de démo : `docs/DEMO.md` · Travail en équipe : `CONTRIBUTING.md`

## API
| Méthode | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | non | Créer un compte |
| POST | `/api/auth/login` | non | Se connecter |
| GET | `/api/auth/me` | oui | Utilisateur courant |
| PATCH | `/api/auth/me` | oui | Modifier son nom |
| PATCH | `/api/auth/password` | oui | Changer son mot de passe |
| GET | `/api/announcements?q=&type=&category=&status=` | non | Lister / rechercher / filtrer |
| GET | `/api/announcements/stats` | non | Compteurs |
| GET | `/api/announcements/:id` | non | Détail |
| POST | `/api/announcements` | oui | Créer (multipart, photo possible) |
| PUT | `/api/announcements/:id` | auteur | Modifier |
| PATCH | `/api/announcements/:id/status` | auteur | Basculer « récupéré » |
| DELETE | `/api/announcements/:id` | auteur | Supprimer |
| GET | `/api/announcements/mine` | oui | Mes annonces |
| POST | `/api/messages` | oui | Envoyer un message (`announcementId`, `body`, `toUserId` si réponse) |
| GET | `/api/messages/conversations` | oui | Boîte de réception |
| GET | `/api/messages/conversations/:announcementId/:otherId` | oui | Une conversation (marque comme lu) |
| GET | `/api/messages/unread-count` | oui | Messages non lus |

## Structure
```
FindIt/
├── client/            # React
│   └── src/
│       ├── components/   # Navbar, Hero, Stats, Filters, AnnouncementCard, AnnouncementForm, AuthModal
│       ├── context/      # AuthContext (utilisateur connecté)
│       ├── api.js        # appels au backend
│       └── App.jsx       # page principale
├── server/            # Express
│   └── src/
│       ├── routes/       # auth.js, announcements.js
│       ├── middleware/   # auth.js (JWT)
│       ├── db.js         # SQLite + tables
│       └── validation.js
├── tests/smoke-test.sh
├── docker-compose.yml
└── Jenkinsfile
```
