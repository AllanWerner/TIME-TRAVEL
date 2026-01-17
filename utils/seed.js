const mongoose = require('mongoose');
require('dotenv').config();

const Timeline = require('../models/Timeline');
const Character = require('../models/Character');
const Artefact = require('../models/Artefact');
const User = require('../models/User');
const Voyage = require('../models/Voyage');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://admin:secret@localhost:27018/timetravel?authSource=admin';

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✓ Connexion MongoDB établie');

    // Nettoyer les données existantes
    await Promise.all([
      Timeline.deleteMany({}),
      Character.deleteMany({}),
      Artefact.deleteMany({}),
      User.deleteMany({}),
      Voyage.deleteMany({})
    ]);
    console.log('✓ Données existantes supprimées');

    // 1. Créer les Timelines
    const revolutionFrancaise = await Timeline.create({
      name: 'Révolution Française',
      startYear: 1789,
      endYear: 1799,
      era: 'Moderne',
      isActive: true
    });

    const renaissanceItalienne = await Timeline.create({
      name: 'Renaissance Italienne',
      startYear: 1400,
      endYear: 1600,
      era: 'Renaissance',
      isActive: true
    });

    const antiquiteEgyptienne = await Timeline.create({
      name: 'Antiquité Égyptienne',
      startYear: -3000,
      endYear: -30,
      era: 'Antiquité',
      isActive: true
    });

    console.log('✓ Timelines créées');

    // 2. Créer les Characters
    const leonardoDaVinci = await Character.create({
      name: 'Leonardo da Vinci',
      birthYear: 1452,
      deathYear: 1519,
      timeline: renaissanceItalienne._id,
      role: 'artiste',
      importanceScore: 100
    });

    const napoleonBonaparte = await Character.create({
      name: 'Napoleon Bonaparte',
      birthYear: 1769,
      deathYear: 1821,
      timeline: revolutionFrancaise._id,
      role: 'souverain',
      importanceScore: 95
    });

    const maximillienRobespierre = await Character.create({
      name: 'Maximilien Robespierre',
      birthYear: 1758,
      deathYear: 1794,
      timeline: revolutionFrancaise._id,
      role: 'révolutionnaire',
      importanceScore: 85
    });

    const michelangelo = await Character.create({
      name: 'Michelangelo Buonarroti',
      birthYear: 1475,
      deathYear: 1564,
      timeline: renaissanceItalienne._id,
      role: 'artiste',
      importanceScore: 98
    });

    const cleopatre = await Character.create({
      name: 'Cléopâtre VII',
      birthYear: -69,
      deathYear: -30,
      timeline: antiquiteEgyptienne._id,
      role: 'souverain',
      importanceScore: 92
    });

    console.log('✓ Personnages créés');

    // 3. Créer les Artefacts
    const monaLisa = await Artefact.create({
      title: 'La Joconde (Mona Lisa)',
      discoveryYear: 1503,
      material: 'papier',
      character: leonardoDaVinci._id,
      timeline: renaissanceItalienne._id,
      value: 1000
    });

    const codeNapoleon = await Artefact.create({
      title: 'Code Napoléon',
      discoveryYear: 1804,
      material: 'papier',
      character: napoleonBonaparte._id,
      timeline: revolutionFrancaise._id,
      value: 850
    });

    const davidMichelangelo = await Artefact.create({
      title: 'David de Michel-Ange',
      discoveryYear: 1504,
      material: 'pierre',
      character: michelangelo._id,
      timeline: renaissanceItalienne._id,
      value: 950
    });

    const declarationDroitsHomme = await Artefact.create({
      title: 'Déclaration des Droits de l\'Homme et du Citoyen',
      discoveryYear: 1789,
      material: 'papier',
      timeline: revolutionFrancaise._id,
      value: 900
    });

    const pierreRosette = await Artefact.create({
      title: 'Pierre de Rosette',
      discoveryYear: 1799,
      material: 'pierre',
      timeline: antiquiteEgyptienne._id,
      value: 920
    });

    console.log('✓ Artefacts créés');

    // 4. Créer les Users
    const user1 = await User.create({
      username: 'jean.dupont',
      email: 'jean.dupont@email.com',
      password: 'password123',
      role: 'visitor'
    });

    const user2 = await User.create({
      username: 'marie.martin',
      email: 'marie.martin@email.com',
      password: 'password123',
      role: 'visitor'
    });

    const admin = await User.create({
      username: 'admin',
      email: 'admin@timetravel.com',
      password: 'admin123',
      role: 'admin'
    });

    console.log('✓ Utilisateurs créés');

    // 5. Créer les Voyages
    const aujourdhui = new Date();
    const dans7Jours = new Date(aujourdhui);
    dans7Jours.setDate(dans7Jours.getDate() + 7);

    const dans14Jours = new Date(aujourdhui);
    dans14Jours.setDate(dans14Jours.getDate() + 14);

    const dans21Jours = new Date(aujourdhui);
    dans21Jours.setDate(dans21Jours.getDate() + 21);

    const il7Jours = new Date(aujourdhui);
    il7Jours.setDate(il7Jours.getDate() - 7);

    const il14Jours = new Date(aujourdhui);
    il14Jours.setDate(il14Jours.getDate() - 14);

    // Voyages programmés
    await Voyage.create({
      user: user1._id,
      timeline: renaissanceItalienne._id,
      character: leonardoDaVinci._id,
      dateVoyage: dans7Jours,
      status: 'programmé'
    });

    await Voyage.create({
      user: user2._id,
      timeline: revolutionFrancaise._id,
      character: napoleonBonaparte._id,
      dateVoyage: dans14Jours,
      status: 'programmé'
    });

    await Voyage.create({
      user: user1._id,
      timeline: antiquiteEgyptienne._id,
      character: cleopatre._id,
      dateVoyage: dans21Jours,
      status: 'programmé'
    });

    // Voyages terminés (avec notes)
    await Voyage.create({
      user: user1._id,
      timeline: revolutionFrancaise._id,
      character: maximillienRobespierre._id,
      dateVoyage: il7Jours,
      status: 'terminé',
      rating: 5
    });

    await Voyage.create({
      user: user2._id,
      timeline: renaissanceItalienne._id,
      character: michelangelo._id,
      dateVoyage: il14Jours,
      status: 'terminé',
      rating: 4
    });

    console.log('✓ Voyages créés');

    console.log('\n=== RÉSUMÉ DES DONNÉES ===');
    console.log(`Timelines: ${await Timeline.countDocuments()}`);
    console.log(`Personnages: ${await Character.countDocuments()}`);
    console.log(`Artefacts: ${await Artefact.countDocuments()}`);
    console.log(`Utilisateurs: ${await User.countDocuments()}`);
    console.log(`Voyages: ${await Voyage.countDocuments()}`);
    console.log('\n✓ Seed terminé avec succès !');

    process.exit(0);
  } catch (error) {
    console.error('✗ Erreur lors du seed:', error);
    process.exit(1);
  }
};

seedData();