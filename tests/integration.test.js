const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const Timeline = require('../models/Timeline');
const Character = require('../models/Character');
const Artefact = require('../models/Artefact');
const User = require('../models/User');
const Voyage = require('../models/Voyage');

// Configuration pour les tests
const MONGODB_URI_TEST = process.env.MONGODB_URI_TEST || 'mongodb://localhost:27017/timetravel-test';


beforeAll(async () => {
  await mongoose.connect(MONGODB_URI_TEST);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

beforeEach(async () => {
  await Promise.all([
    Timeline.deleteMany({}),
    Character.deleteMany({}),
    Artefact.deleteMany({}),
    User.deleteMany({}),
    Voyage.deleteMany({})
  ]);
});



describe('TimeTravel Museum API', () => {
    // - Tests pour les validations temporelles
  describe('Tests de Validation Temporelle', () => {
    
    test('Devrait empêcher la création d\'un personnage avec mort avant naissance', async () => {
      const timeline = await Timeline.create({
        name: 'Test Timeline',
        startYear: 1400,
        endYear: 1600,
        era: 'Renaissance'
      });

      const response = await request(app)
        .post('/api/v1/characters')
        .send({
          name: 'Personnage Paradoxal',
          birthYear: 1500,
          deathYear: 1450,
          timeline: timeline._id,
          role: 'artiste',
          importanceScore: 50
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Paradoxe temporel');
    });

    test('Devrait empêcher l\'association d\'un artefact à un personnage né après sa découverte', async () => {
      const timeline = await Timeline.create({
        name: 'Renaissance',
        startYear: 1400,
        endYear: 1600,
        era: 'Renaissance'
      });

      const character = await Character.create({
        name: 'Artiste Futur',
        birthYear: 1550,
        timeline: timeline._id,
        role: 'artiste',
        importanceScore: 70
      });

      const response = await request(app)
        .post('/api/v1/artefacts')
        .send({
          title: 'Artefact Ancien',
          discoveryYear: 1450,
          material: 'pierre',
          character: character._id,
          timeline: timeline._id,
          value: 500
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Paradoxe temporel');
    });

    test('Devrait valider qu\'un personnage appartient à la timeline spécifiée', async () => {
      const timeline1 = await Timeline.create({
        name: 'Timeline 1',
        startYear: 1400,
        endYear: 1600,
        era: 'Renaissance'
      });

      // Personnage né en 1700, mais timeline 1 est 1400-1600
      const response = await request(app)
        .post('/api/v1/characters')
        .send({
          name: 'Personnage Incohérent',
          birthYear: 1700,
          timeline: timeline1._id,
          role: 'artiste',
          importanceScore: 60
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Impossible de valider: Date de naissance exclu de la timeline');
    });

  });

  // - Tests pour les limites de réservation
  describe('Tests du Système de Réservation', () => {

    let timeline, character, user;

    beforeEach(async () => {
      timeline = await Timeline.create({
        name: 'Test Timeline',
        startYear: 1789,
        endYear: 1799,
        era: 'Moderne',
        isActive: true
      });

      character = await Character.create({
        name: 'Test Character',
        birthYear: 1790,
        timeline: timeline._id,
        role: 'révolutionnaire',
        importanceScore: 80
      });

      user = await User.create({
        username: 'testuser',
        email: 'test@test.com',
        password: 'password123',
        role: 'visitor'
      });
    });

    test('Devrait créer une réservation valide', async () => {
      const dateVoyage = new Date();
      dateVoyage.setDate(dateVoyage.getDate() + 10);

      const response = await request(app)
        .post('/api/v1/voyages/reserver')
        .send({
          userId: user._id,
          timelineId: timeline._id,
          characterId: character._id,
          dateVoyage: dateVoyage.toISOString()
        });

      expect(response.status).toBe(201);
      expect(response.body.message).toBe('Voyage réservé avec succès');
      expect(response.body.voyage.status).toBe('programmé');
    });

    test('Devrait limiter à 3 voyages futurs par utilisateur', async () => {
      // Créer 3 voyages futurs
      for (let i = 1; i <= 3; i++) {
        const dateVoyage = new Date();
        dateVoyage.setDate(dateVoyage.getDate() + i * 7);

        await Voyage.create({
          user: user._id,
          timeline: timeline._id,
          character: character._id,
          dateVoyage,
          status: 'programmé'
        });
      }

      // Tenter de créer un 4ème voyage
      const dateVoyage = new Date();
      dateVoyage.setDate(dateVoyage.getDate() + 30);

      const response = await request(app)
        .post('/api/v1/voyages/reserver')
        .send({
          userId: user._id,
          timelineId: timeline._id,
          characterId: character._id,
          dateVoyage: dateVoyage.toISOString()
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Limite de 3 voyages futurs atteinte');
    });

  });

  // - Tests pour les statistiques
  describe('Tests des Statistiques', () => {

    beforeEach(async () => {
      const timeline = await Timeline.create({
        name: 'Renaissance',
        startYear: 1400,
        endYear: 1600,
        era: 'Renaissance'
      });

      await Character.create({
        name: 'Character 1',
        birthYear: 1450,
        timeline: timeline._id,
        role: 'artiste',
        importanceScore: 90
      });

      await Character.create({
        name: 'Character 2',
        birthYear: 1500,
        timeline: timeline._id,
        role: 'scientifique',
        importanceScore: 85
      });
    });

    test('Devrait calculer la densité temporelle correctement', async () => {
      const response = await request(app)
        .get('/api/v1/stats/densiteTemporelle');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('densiteParSiecle');
      expect(response.body).toHaveProperty('importanceParTimeline');
    });

    test('Devrait retourner le top 10 des personnages', async () => {
      const response = await request(app)
        .get('/api/v1/stats/topPersonnages');

      expect(response.status).toBe(200);
      expect(response.body.personnages).toBeInstanceOf(Array);
      expect(response.body.personnages.length).toBeGreaterThan(0);
      expect(response.body.personnages[0]).toHaveProperty('importanceScore');
    });

  });
  
});