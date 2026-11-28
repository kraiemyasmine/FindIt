# Travailler à plusieurs sur FindIt

## Branches
- `main` : version stable, uniquement les versions livrables (taguées `v1.0.0`, etc.).
- `dev` : intégration. **Personne ne pousse directement** sur `main` ni `dev`.
- `feature/<nom-court>` : une branche par fonctionnalité, créée depuis `dev`.

```bash
git checkout dev && git pull
git checkout -b feature/notifications
# ... travail, commits ...
git push -u origin feature/notifications     # puis ouvrir une Pull Request vers dev
```

## Commits
Petits et fréquents, message clair : `ajoute la table notifications`, `corrige le score de correspondance`. Évite « update » ou « fix ».

## Relecture d'une Pull Request (checklist du relecteur)
- ☐ La PR fait **une seule chose** et sa description l'explique.
- ☐ Le code démarre : `npm install` + `npm run dev` côté `server` et `client`.
- ☐ `cd server && npm test` passe.
- ☐ Les routes qui modifient des données exigent `requireAuth` (et vérifient les droits).
- ☐ Les entrées sont validées côté serveur, pas seulement dans le formulaire.
- ☐ Pas de mot de passe, secret ou fichier `.env` / base de données dans les commits.
- ☐ Interface testée sur petit écran et avec un utilisateur non connecté.
- ☐ Les scénarios de test de la fonctionnalité sont ajoutés à `docs/TESTING.md`.

## Fichiers où les conflits Git sont fréquents
Plusieurs personnes les modifient. Fais des changements **courts** dans ces fichiers et fusionne souvent :

| Fichier | Pourquoi | Conseil |
|---|---|---|
| `client/src/App.jsx` | Chacun ajoute ses routes | Ajouter les lignes à la fin de la liste |
| `client/src/components/Navbar.jsx` | Chacun ajoute un lien | Une ligne par lien |
| `client/src/extra.css` | Chacun ajoute des styles | Créer **votre propre fichier CSS** (ex. `matches.css`) et l'importer dans `main.jsx` |
| `server/src/db.js` | Chacun ajoute des tables | Ajouter votre bloc `CREATE TABLE` à la fin, avec un commentaire |
| `server/src/index.js` | Chacun monte ses routes | Une ligne `app.use(...)` par fonctionnalité |

Si un conflit apparaît, garde **les deux versions** (celle de `dev` et la tienne), puis relance l'application.

## Ordre de fusion conseillé avant la démo
1. Le membre 1 (base) est déjà dans `dev`.
2. Le membre 2 puis le membre 3 mettent à jour leur branche : `git checkout feature/x && git merge dev`, règlent les conflits, relancent les tests, puis ouvrent la PR.
3. Test global (`docs/TESTING.md`) sur `dev`.
4. Fusion `dev` → `main`, puis tag : `git tag v1.0.0 && git push --tags`.

## Gel du code
Dernier ajout de fonctionnalité **48 heures avant la démo**. Ensuite : corrections de bugs, rapport, répétition.
