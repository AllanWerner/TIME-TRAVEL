# TimeTravel Museum API

API REST pour la gestion du TimeTravel Museum - Voyages temporels en réalité virtuelle avec Node.js, Express et MongoDB.

## Description

TimeTravel Museum est une API qui permet de gérer un musée de réalité virtuelle offrant des voyages dans le temps. L'API gère les frises chronologiques (timelines), les personnages historiques, les artefacts et les réservations de voyages VR.

Le système inclut des validations temporelles strictes pour éviter les paradoxes historiques et assure la cohérence des données à travers le temps.

## Fonctionnalités

- Gestion des timelines (frises chronologiques) par ères historiques
- Catalogage de personnages historiques avec scores d'importance
- Base de données d'artefacts avec calcul automatique du siècle
- Système de réservation de voyages VR avec limite par utilisateur
- Validations temporelles pour éviter les paradoxes
- Statistiques et agrégations avancées (densité temporelle, top personnages)
- Soft delete pour préserver l'intégrité historique
- Index MongoDB optimisés pour les requêtes temporelles

## Technologies

- Node.js v18+
- Express.js v4.18
- MongoDB v7.0
- Mongoose v8.0
- JWT pour l'authentification
- Bcrypt pour le hachage des mots de passe
- Docker & Docker Compose

## Prérequis

- Node.js version 18 ou supérieure
- MongoDB version 7.0 ou supérieure
- Docker et Docker Compose (optionnel)
- npm ou yarn

## Installation

### Option 1 : Installation Standard

#### 1. Cloner le projet

```bash
git clone https://github.com/AllanWerner/TIME-TRAVEL.git
cd TIME-TRAVEL
```

#### 2. Installer les dépendances

```bash
npm install
```

#### 3. Configurer l'environnement

Créez un fichier `.env` à la racine :

```env
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/timetravel_museum
JWT_SECRET=votre_secret_jwt_super_securise
```

#### 4. Démarrer MongoDB

Sur Windows :
```bash
net start MongoDB
```

Sur macOS/Linux :
```bash
sudo systemctl start mongod
```

#### 5. Peupler la base de données

```bash
npm run seed
```

#### 6. Démarrer le serveur

```bash
npm run dev
```

Le serveur démarre sur http://localhost:3000

### Option 2 : Installation avec Docker

#### 1. Cloner le projet

```bash
git clone https://github.com/AllanWerner/TIME-TRAVEL.git
cd TIME-TRAVEL
```

#### 2. Démarrer avec Docker Compose

```bash
docker-compose up -d
```

#### 3. Peupler la base de données

```bash
docker-compose run --rm api npm run seed
```

L'API est disponible sur http://localhost:3000

## Structure du projet

```
timetravel-api/
├── models/
│   ├── Timeline.js          # Frises chronologiques
│   ├── Character.js         # Personnages historiques
│   ├── Artefact.js          # Artefacts
│   ├── User.js              # Utilisateurs
│   └── Voyage.js            # Voyages VR
├── routes/
│   ├── timelines.js
│   ├── characters.js
│   ├── artefacts.js
│   ├── voyages.js
│   └── stats.js
├── middlewares/
│   ├── auth.js              # Authentification JWT
│   └── timeParadox.js       # Validation temporelle
├── utils/
│   ├── timeValidator.js     # Validateurs temporels
│   └── seed.js              # Script de peuplement
├── tests/
│   └── integration.test.js
├── app.js
├── docker-compose.yml
├── Dockerfile
└── package.json
```

## Scripts disponibles

```bash
npm start          # Démarrer en production
npm run dev        # Démarrer en développement (nodemon)
npm run seed       # Peupler la base de données
npm test           # Exécuter les tests
```

## Documentation API

### URL de base

```
http://localhost:3000/api/v1
```

### Documentation interactive

Une fois le serveur démarré, accédez à la documentation Swagger :

```
http://localhost:3000/api-docs
```

### Endpoints

#### Timelines

```
GET    /api/v1/timelines           Lister les timelines actives
GET    /api/v1/timelines/:id       Détails d'une timeline
POST   /api/v1/timelines           Créer une timeline
PUT    /api/v1/timelines/:id       Modifier une timeline
DELETE /api/v1/timelines/:id       Supprimer (soft delete)
```

#### Characters (Personnages)

```
GET    /api/v1/characters          Lister les personnages (filtres: timeline, role)
GET    /api/v1/characters/:id      Détails d'un personnage
POST   /api/v1/characters          Créer un personnage
PUT    /api/v1/characters/:id      Modifier un personnage
DELETE /api/v1/characters/:id      Supprimer (soft delete)
```

#### Artefacts

```
GET    /api/v1/artefacts           Lister les artefacts (filtres: timeline, material, century)
GET    /api/v1/artefacts/:id       Détails d'un artefact
POST   /api/v1/artefacts           Créer un artefact
PUT    /api/v1/artefacts/:id       Modifier un artefact
DELETE /api/v1/artefacts/:id       Supprimer (soft delete)
```

#### Voyages

```
POST   /api/v1/voyages/reserver              Réserver un voyage VR
GET    /api/v1/voyages/historique/:userId    Historique des voyages d'un utilisateur
GET    /api/v1/voyages/futurs/:userId        Voyages futurs d'un utilisateur
POST   /api/v1/voyages/:id/annuler           Annuler un voyage
PUT    /api/v1/voyages/:id/noter             Noter un voyage terminé (1-5)
GET    /api/v1/voyages                       Lister tous les voyages
```

#### Statistiques

```
GET    /api/v1/stats/densite-temporelle      Densité par siècle et importance par timeline
GET    /api/v1/stats/top-personnages         Top 10 personnages par importance
GET    /api/v1/stats/voyages-populaires      Timelines les plus réservées
GET    /api/v1/stats/overview                Vue d'ensemble globale
GET    /api/v1/stats/eras                    Statistiques par ère
```

## Exemples de requêtes

### Créer une timeline

```bash
curl -X POST http://localhost:3000/api/v1/timelines \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Révolution Française",
    "startYear": 1789,
    "endYear": 1799,
    "era": "Moderne"
  }'
```

Réponse :
```json
{
  "_id": "64f7b3a2c1234567890abcde",
  "name": "Révolution Française",
  "startYear": 1789,
  "endYear": 1799,
  "era": "Moderne",
  "isActive": true,
  "duration": 10,
  "createdAt": "2026-01-17T10:00:00.000Z"
}
```

### Créer un personnage

```bash
curl -X POST http://localhost:3000/api/v1/characters \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Napoleon Bonaparte",
    "birthYear": 1769,
    "deathYear": 1821,
    "timeline": "64f7b3a2c1234567890abcde",
    "role": "souverain",
    "importanceScore": 95
  }'
```

Réponse :
```json
{
  "_id": "64f7b3a2c1234567890abcdf",
  "name": "Napoleon Bonaparte",
  "birthYear": 1769,
  "deathYear": 1821,
  "timeline": {
    "_id": "64f7b3a2c1234567890abcde",
    "name": "Révolution Française"
  },
  "role": "souverain",
  "importanceScore": 95,
  "age": 52
}
```

### Créer un artefact

```bash
curl -X POST http://localhost:3000/api/v1/artefacts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Code Napoléon",
    "discoveryYear": 1804,
    "material": "papier",
    "character": "64f7b3a2c1234567890abcdf",
    "timeline": "64f7b3a2c1234567890abcde",
    "value": 850
  }'
```

Réponse :
```json
{
  "_id": "64f7b3a2c1234567890abce0",
  "title": "Code Napoléon",
  "discoveryYear": 1804,
  "century": 19,
  "material": "papier",
  "character": {
    "_id": "64f7b3a2c1234567890abcdf",
    "name": "Napoleon Bonaparte"
  },
  "timeline": {
    "_id": "64f7b3a2c1234567890abcde",
    "name": "Révolution Française"
  },
  "value": 850
}
```

### Réserver un voyage VR

```bash
curl -X POST http://localhost:3000/api/v1/voyages/reserver \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "64f7b3a2c1234567890abce1",
    "timelineId": "64f7b3a2c1234567890abcde",
    "characterId": "64f7b3a2c1234567890abcdf",
    "dateVoyage": "2026-02-15T10:00:00Z"
  }'
```

Réponse :
```json
{
  "message": "Voyage réservé avec succès",
  "voyage": {
    "_id": "64f7b3a2c1234567890abce2",
    "user": "64f7b3a2c1234567890abce1",
    "timeline": {
      "_id": "64f7b3a2c1234567890abcde",
      "name": "Révolution Française"
    },
    "character": {
      "_id": "64f7b3a2c1234567890abcdf",
      "name": "Napoleon Bonaparte"
    },
    "dateVoyage": "2026-02-15T10:00:00.000Z",
    "status": "programmé"
  },
  "voyagesRestants": 2
}
```

### Lister les personnages d'une timeline

```bash
curl "http://localhost:3000/api/v1/characters?timeline=64f7b3a2c1234567890abcde"
```

### Lister les artefacts par siècle

```bash
curl "http://localhost:3000/api/v1/artefacts?century=19"
```

### Obtenir la densité temporelle

```bash
curl http://localhost:3000/api/v1/stats/densite-temporelle
```

Réponse :
```json
{
  "densiteParSiecle": {
    "personnages": [
      {
        "century": 18,
        "personnages": 3,
        "importanceMoyenne": 88.33
      },
      {
        "century": 19,
        "personnages": 2,
        "importanceMoyenne": 90.5
      }
    ],
    "artefacts": [
      {
        "century": 19,
        "artefacts": 2,
        "valeurMoyenne": 875
      }
    ]
  },
  "importanceParTimeline": [
    {
      "timelineId": "64f7b3a2c1234567890abcde",
      "timelineName": "Révolution Française",
      "personnages": 3,
      "importanceMoyenne": 88.33
    }
  ]
}
```

### Top 10 personnages

```bash
curl http://localhost:3000/api/v1/stats/top-personnages
```

### Annuler un voyage

```bash
curl -X POST http://localhost:3000/api/v1/voyages/64f7b3a2c1234567890abce2/annuler
```

### Noter un voyage terminé

```bash
curl -X PUT http://localhost:3000/api/v1/voyages/64f7b3a2c1234567890abce2/noter \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 5
  }'
```

## Modèle de données

Le projet utilise MongoDB avec Mongoose et les schémas suivants :

**Timeline** (Frise chronologique)
- name (unique)
- startYear (-3000 à 2024)
- endYear (≥ startYear)
- era (Antiquité, Moyen-Âge, Renaissance, Moderne, Contemporain)
- isActive, virtualLock

**Character** (Personnage historique)
- name
- birthYear (≤ deathYear)
- deathYear (optionnel)
- timeline (référence Timeline)
- role (souverain, scientifique, artiste, explorateur, révolutionnaire)
- importanceScore (1-100)
- virtualLock

**Artefact** (Objet historique)
- title
- discoveryYear (≤ année actuelle)
- century (calculé automatiquement)
- material (pierre, métal, textile, papier, numérique)
- character (référence Character, optionnel)
- timeline (référence Timeline)
- value (0-1000)
- virtualLock

**User** (Utilisateur)
- username (unique)
- email (unique)
- password (hashé avec bcrypt)
- role (visitor, admin)

**Voyage** (Voyage VR)
- user (référence User)
- timeline (référence Timeline)
- character (référence Character)
- dateVoyage (dans le futur)
- status (programmé, terminé, annulé)
- rating (1-5, optionnel)
- virtualLock

## Validations temporelles

Le système implémente plusieurs validations pour éviter les paradoxes :

1. **Cohérence naissance/mort** : Un personnage ne peut mourir avant de naître
2. **Cohérence personnage/timeline** : Un personnage doit être né pendant la période de sa timeline
3. **Cohérence artefact/personnage** : Un artefact ne peut être associé à un personnage né après sa découverte
4. **Cohérence voyage** : Le personnage d'un voyage doit appartenir à la timeline sélectionnée
5. **Limite voyages** : Maximum 3 voyages futurs par utilisateur
6. **Dates futures** : Les voyages doivent être programmés dans le futur

## Contraintes importantes

- Soft delete uniquement (champ virtualLock) pour préserver l'historique
- Index MongoDB optimisés pour les requêtes temporelles
- Calcul automatique du siècle pour les artefacts
- Logging de toutes les modifications importantes
- API versionnée (v1)

## Tests

### Exécuter les tests

```bash
npm test
```

### Tests d'intégration

Le projet inclut des tests pour :
- Validations temporelles (paradoxes)
- Système de réservation (limite 3 voyages)
- Annulation de voyages
- Agrégations statistiques

### Tester manuellement

Utilisez la collection Postman ou les exemples curl ci-dessus.

## Données de test

Le script seed crée automatiquement :

- 3 Timelines (Révolution Française, Renaissance Italienne, Antiquité Égyptienne)
- 5 Personnages (Leonardo da Vinci, Napoleon, Robespierre, Michelangelo, Cléopâtre)
- 5 Artefacts (Mona Lisa, Code Napoléon, David, Déclaration des Droits, Pierre de Rosette)
- 3 Utilisateurs (2 visiteurs + 1 admin)
- 5 Voyages (3 programmés + 2 terminés avec notes)

## Configuration Docker

Le fichier docker-compose.yml configure :

- MongoDB sur le port 27018 (pour éviter conflit avec MongoDB local)
- API sur le port 3000
- Service seed pour peupler la base
- Service test pour exécuter les tests
- Network bridge pour la communication inter-conteneurs

Pour utiliser MongoDB via Docker :

```bash
# Démarrer uniquement MongoDB
docker-compose up -d mongodb

# Se connecter
mongosh "mongodb://admin:secret@localhost:27018/timetravel_museum?authSource=admin"
```

## Codes de réponse HTTP

```
200 OK                  Requête réussie
201 Created             Ressource créée
400 Bad Request         Erreur de validation ou paradoxe temporel
404 Not Found           Ressource non trouvée
500 Internal Error      Erreur serveur
```

## Dépannage

### Erreur de connexion MongoDB

Si vous obtenez "ECONNREFUSED" :

1. Vérifiez que MongoDB est démarré
2. Utilisez 127.0.0.1 au lieu de localhost dans l'URI
3. Vérifiez le port (27017 local, 27018 Docker)

### Erreur d'index duplicate

Supprimez les index existants et redémarrez :

```bash
mongosh
use timetravel_museum
db.timelines.dropIndexes()
```

### Reset complet

```bash
docker-compose down -v
docker-compose up -d
docker-compose run --rm api npm run seed
```

## Contribution

Les contributions sont bienvenues. Pour contribuer :

1. Fork le projet
2. Créer une branche feature
3. Commit les changements
4. Push et ouvrir une Pull Request

## Licence

Ce projet est sous licence MIT.

## Auteur

Allan Werner - https://github.com/AllanWerner

## Ressources

- Documentation MongoDB : https://docs.mongodb.com/
- Documentation Mongoose : https://mongoosejs.com/docs/
- Documentation Express : https://expressjs.com/
- Guide Docker : https://docs.docker.com/