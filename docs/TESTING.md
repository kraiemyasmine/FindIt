# Plan de test global

À exécuter **avant chaque fusion vers `main`** et la veille de la démo.

## 1. Préparation
```bash
cd backend && npm install && npm run seed -- --reset && npm run dev     # terminal 1
cd frontend && npm install && npm run dev                                # terminal 2
```
Comptes de démo : `amine@demo.tn`, `sarra@demo.tn`, `youssef@demo.tn` — mot de passe `demo1234`.

## 2. Tests automatiques de l'API
```bash
cd backend && npm test
```
Doit afficher **0 fail**. Ces tests couvrent l'authentification, les annonces (droits de l'auteur, photo, recherche, filtres, statistiques) et la messagerie.

## 3. Tests manuels (cocher au fur et à mesure)

| # | Scénario | Résultat attendu | OK |
|---|---|---|---|
| 1 | Créer un compte avec un e-mail invalide | Message d'erreur, pas de compte | ☐ |
| 2 | Créer un compte valide | Connecté, nom affiché en haut | ☐ |
| 3 | Recharger la page (F5) | Toujours connecté | ☐ |
| 4 | Se déconnecter puis se reconnecter | Fonctionne | ☐ |
| 5 | Publier une annonce sans photo | Redirigé vers la page détail, message vert | ☐ |
| 6 | Publier une annonce avec photo (JPG) | Photo visible sur la carte et le détail | ☐ |
| 7 | Publier avec un fichier non image ou > 3 Mo | Refusé avec un message clair | ☐ |
| 8 | Rechercher un mot du titre | Liste filtrée | ☐ |
| 9 | Combiner type + catégorie + statut | Résultats cohérents | ☐ |
| 10 | Ouvrir une annonce, cliquer « Partager » | Lien copié, s'ouvre dans un autre onglet | ☐ |
| 11 | Modifier sa propre annonce | Changements visibles, retour au détail | ☐ |
| 12 | Marquer « récupéré » puis annuler | Statut change, compteurs mis à jour | ☐ |
| 13 | Voir « Mes annonces » et ses 3 onglets | Seulement mes annonces | ☐ |
| 14 | Compte B : ouvrir l'annonce de A | Pas de boutons modifier/supprimer | ☐ |
| 15 | Compte B : ouvrir `/modifier/ID` d'une annonce de A | « Modification impossible » | ☐ |
| 16 | Compte B écrit à A via « Contacter » | Conversation créée | ☐ |
| 17 | Compte A | Pastille rouge sur « Messages », puis 0 après lecture | ☐ |
| 18 | A répond, B voit la réponse | Message affiché (≤ 10 s) | ☐ |
| 19 | Supprimer une annonce | Disparaît, ses messages aussi | ☐ |
| 20 | Profil : changer le nom | Nom mis à jour en haut | ☐ |
| 21 | Profil : changer le mot de passe, se reconnecter | Nouveau mot de passe accepté | ☐ |
| 22 | Non connecté : ouvrir `/mes-annonces`, `/messages`, `/profil` | « Connexion requise » | ☐ |
| 23 | Adresse inexistante (`/nimportequoi`) | Page « introuvable » | ☐ |
| 24 | Réduire la fenêtre à la taille d'un téléphone | Barre du haut lisible, pas de défilement horizontal de la page | ☐ |
| 25 | Arrêter le serveur, recharger | Message d'erreur, pas de page blanche | ☐ |

## 4. Tests des fonctionnalités des autres membres
Chaque membre ajoute ici ses propres scénarios (mêmes colonnes) avant de demander la fusion.

## 5. Bugs trouvés
| Date | Bug | Trouvé par | Corrigé par | État |
|---|---|---|---|---|
| | | | | |
