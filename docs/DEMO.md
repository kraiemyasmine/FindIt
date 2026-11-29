# Script de démonstration (≈ 8 minutes)

## Avant de commencer (10 minutes avant)
1. `cd backend && npm run seed -- --reset` puis `npm run dev`
2. `cd frontend && npm run dev`
3. Deux navigateurs (ou un onglet privé) : l'un connecté en **Amine**, l'autre en **Sarra** (`@demo.tn`, mot de passe `demo1234`).
4. Zoom navigateur à 110 %, notifications désactivées, onglets inutiles fermés.
5. Avoir une photo d'objet prête sur le bureau.
6. Plan B : captures d'écran de chaque étape dans un dossier, au cas où le réseau ou le serveur tombe.

## Déroulé

| Temps | Qui | Ce qui est montré | Ce qu'on dit |
|---|---|---|---|
| 0:00 | Membre 1 | Page d'accueil | Le problème : objets perdus sur le campus, aucun point central. Notre solution : FindIt. |
| 1:00 | Membre 1 | Recherche + filtres | Recherche instantanée côté serveur, filtres type/catégorie/statut. |
| 2:00 | Membre 1 | Inscription, publication avec photo | Validation côté client **et** serveur, upload d'image sécurisé. |
| 3:00 | Membre 1 | Page détail + « Partager » | Chaque annonce a son lien. |
| 3:30 | Membre 1 | **Messagerie** (Sarra écrit à Amine, pastille, réponse) | Les coordonnées restent privées. |
| 4:30 | Membre 2 | Fonctionnalités du membre 2 | *(à compléter)* |
| 6:00 | Membre 3 | Fonctionnalités du membre 3 | *(à compléter)* |
| 7:30 | Tous | Architecture (schéma) et sécurité | React + Express + SQLite, JWT, mots de passe hachés, contrôle des droits côté serveur. |
| 8:00 | Tous | Questions | |

## Questions probables de la prof (préparer une réponse courte)
- **Comment fonctionne la connexion ?** Mot de passe haché avec bcrypt ; le serveur renvoie un JWT valable 7 jours, envoyé dans l'en-tête `Authorization` à chaque requête.
- **Que se passe-t-il si quelqu'un modifie l'annonce d'un autre ?** Le serveur compare l'auteur de l'annonce à l'utilisateur du token et répond 403, même si le bouton est caché côté interface.
- **Pourquoi SQLite ?** Aucune installation, un seul fichier, adapté à un projet de cette taille ; on pourrait migrer vers PostgreSQL.
- **Comment sont protégées les photos ?** Types d'image vérifiés, 3 Mo maximum, nom de fichier aléatoire.
- **Comment avez-vous testé ?** Tests automatiques de l'API (`npm test`) et plan de test manuel (`docs/TESTING.md`).
- **Qui a fait quoi ?** Voir le tableau de répartition dans le rapport et l'historique Git.
