# TimeTravel Museum API

Le TimeTravel Museum est une API innovante qui permet de gérer un musée de réalité virtuelle offrant des voyages dans le temps. L'API gère les frises chronologiques (timelines), les personnages historiques, les artefacts et les réservations de voyages VR.

Technologies utilisées

    * Node.js & Express - Backend
    * MongoDB & Mongoose - Base de données NoSQL
    * JWT & Bcrypt - Authentification et sécurité
    * Docker - Conteneurisation
    * Jest & Supertest - Tests d'intégration
    * Swagger - Documentation API

✨ Caractéristiques
🔐 Sécurité Temporelle

✅ Validation stricte des paradoxes temporels
✅ Impossibilité de créer un personnage mort avant sa naissance
✅ Validation de cohérence timeline/personnage/artefact
✅ Soft delete pour préserver l'historique

📊 Statistiques Avancées

📈 Densité temporelle par siècle
🏆 Top 10 des personnages par importance
🎯 Timelines les plus populaires
⭐ Taux de satisfaction des voyages

🚀 Système de Voyages

🎫 Réservation de voyages VR
🔒 Limite de 3 voyages futurs par utilisateur
⏰ Gestion des statuts (programmé, terminé, annulé)
⭐ Système de notation post-voyage

🗃️ Gestion des Données

🌍 Timelines avec périodes historiques
👥 Personnages historiques avec scores d'importance
🏺 Artefacts avec calcul automatique du siècle
👤 Utilisateurs avec authentification

## Installation

Prérequis
    Node.js v18+
    MongoDB 7.0+
    Docker (optionnel)

Installation Standard

bash: Cloner le dépôt
    git clone <url-du-repo>
    cd timetravel-api

# Installer les dépendances
npm install

# Copier le fichier d'environnement
cp .env.example .env

# Modifier .env avec vos paramètres

# Peupler la base de données
npm run seed

# Démarrer le serveur
    npm run dev
    Installation avec Docker

    bash: Cloner le dépôt
        git clone <url-du-repo>
        cd timetravel-api

# Lancer avec Docker Compose
docker-compose up -d

# Peupler la base de données
npm run seed

# L'API est disponible sur http://localhost:3000
⚙️ Configuration
Variables d'environnement (.env)
-----
envNODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/timetravel_museum
JWT_SECRET=votre_secret_jwt_super_securise_changez_moi
-----

MongoDB
La base de données sera automatiquement créée au premier lancement. Les index suivants sont configurés :

    - Timeline: Index unique sur name (pour timelines actives)
    - Character: Index composé sur timeline + birthYear, index sur importanceScore
    - Artefact: Index sur discoveryYear (décroissant), timeline, century
    - Voyage: Index sur user + status, dateVoyage


## Utilisation
Démarrage rapide
    bash: Mode développement (avec nodemon)
    npm run dev

# Mode production
npm start

# Exécuter les tests
npm test

# Peupler avec des données de test
npm run seed


Documentation interactive
Une fois le serveur démarré, accédez à la documentation Swagger :
http://localhost:3000/api-docs


🛣️ API Endpoints
Base URL
http://localhost:3000/api/v1

Timelines

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/timelines` | Lister les timelines actives |
| POST | `/timelines` | Créer un timeline |
| GET | `/timelines/:id` | Détails d'une timeline |
| DELETE | `/timelines/:id` | Soft delete  une timeline |

#### characters

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/characters` | Lister les personnages |
| GET | `/characters/:id` | Détails d'un personnage |
| POST | `/characters` | Créer un personnage |
| DELETE | `/characters/:id` |  Soft delete un personnages|

#### Voyages

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/voyages/reserver` | Créer un voyage |
| GET | `/voyages/historique/:userId` | Historique des voyages d'un utilisateur |
| POST | `/voyages/:id/annuler` |Annuler un voyage futur |
| PUT | `/voyages/:id/terminer` | Terminer un voyage |

#### artefacts

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/artefacts` | Créer un artefact |
| GET | `/artefacts/:Id` | Récupérer un artefact |
| GET | `/artefacts` | Lister tous les artefacts |
| DELETE | `/artefacts/:id` | Soft delete un artefact |

#### stats

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/stats/densiteTemporelle` |  Densité par siècles |
| GET | `/stats/topPersonnages` | Top 10 personnages |
| GET | `/stats/voyagesPopulaires` |Timelines populaires |


📝 Exemples de Requêtes

# Créer une Timeline
bashcurl -X POST http://localhost:3000/api/v1/timelines \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Révolution Française",
    "startYear": 1789,
    "endYear": 1799,
    "era": "Moderne"
  }'

# Créer un Personnage
bashcurl -X POST http://localhost:3000/api/v1/characters \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Napoleon Bonaparte",
    "birthYear": 1769,
    "deathYear": 1821,
    "timeline": "64f7b3a2c1234567890abcde",
    "role": "souverain",
    "importanceScore": 95
  }'

# Réserver un Voyage
bashcurl -X POST http://localhost:3000/api/v1/voyages/reserver \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "64f7b3a2c1234567890abcde",
    "timelineId": "64f7b3a2c1234567890abcde",
    "characterId": "64f7b3a2c1234567890abcde",
    "dateVoyage": "2025-02-15T10:00:00Z"
  }'

# Obtenir les Statistiques

Densité temporelle
curl http://localhost:3000/api/v1/stats/densiteTemporelle

# Top personnages
curl http://localhost:3000/api/v1/stats/topPersonnages

# Voyages populaires
curl http://localhost:3000/api/v1/stats/voyagesPopulaires


🧪 Tests
Le projet inclut des tests d'intégration complets avec Jest et Supertest.
bash# Exécuter tous les tests
npm test

# Exécuter en mode watch
npm run test:watch

# Tests avec couverture
npm test -- --coverage
Tests inclus

Validations Temporelles

Paradoxe naissance/mort
Cohérence artefact/personnage
Validation timeline/personnage


Système de Voyages

Réservation valide
Limite de 3 voyages futurs
Annulation de voyage


Statistiques

Calcul de densité temporelle
Top personnages
Agrégations MongoDB