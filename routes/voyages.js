const express = require('express');
const router = express.Router();
const Voyage = require('../models/Voyage');
const Timeline = require('../models/Timeline');
const Character = require('../models/Character');


// POST /api/v1/voyages/reserver - Réserver un voyage
router.post('/reserver', async (req, res) => {
  try {
    const { timelineId, characterId, dateVoyage, userId } = req.body;

    // Validation des données requises
    if (!timelineId || !characterId || !dateVoyage || !userId) {
      return res.status(400).json({ 
        error: 'Tous les champs sont requis: timelineId, characterId, dateVoyage, userId' 
      });
    }

    // Vérifier que la timeline est active
    const timeline = await Timeline.findById(timelineId);
    if (!timeline || !timeline.isActive || timeline.virtualLock) {
      return res.status(400).json({ error: 'Timeline non disponible' });
    }

    // Vérifier que le character est actif
    const character = await Character.findById(characterId);
    if (!character || character.virtualLock) {
      return res.status(400).json({ error: 'Personnage non disponible' });
    }

    // Vérifier que le character appartient à la timeline
    if (character.timeline.toString() !== timelineId) {
      return res.status(400).json({ 
        error: 'Le personnage n\'appartient pas à cette timeline' 
      });
    }

    // Vérifier la limite de 3 voyages futurs par utilisateur
    const voyagesFuturs = await Voyage.countDocuments({
      user: userId,
      status: 'programmé',
      dateVoyage: { $gte: new Date() }
    });

    if (voyagesFuturs >= 3) {
      return res.status(400).json({ 
        error: 'Limite de 3 voyages futurs atteinte',
        message: 'Vous devez annuler ou attendre la fin d\'un voyage avant d\'en réserver un nouveau'
      });
    }

    // Créer le voyage
    const voyage = new Voyage({
      user: userId,
      timeline: timelineId,
      character: characterId,
      dateVoyage: new Date(dateVoyage),
      status: 'programmé'
    });

    await voyage.save();
    await voyage.populate(['timeline', 'character', 'user']);

    console.log(`[VOYAGE RESERVED] User ${userId} - ${timeline.name} - ${character.name} - ${dateVoyage}`);

    res.status(201).json({
      message: 'Voyage réservé avec succès',
      voyage,
      voyagesRestants: 3 - (voyagesFuturs + 1)
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/v1/voyages/historique/:userId - Historique des voyages d'un utilisateur
router.get('/historique/:userId', async (req, res) => {
  try {
    const voyages = await Voyage.find({
      user: req.params.userId,
      status: { $in: ['terminé', 'annulé'] }
    })
    .populate('timeline')
    .populate('character')
    .populate('user', '-password')
    .sort({ dateVoyage: -1 });

    res.json({
      total: voyages.length,
      voyages
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/v1/voyages/:id/annuler -- Annuler un voyage futur
router.post('/:id/annuler', async (req, res) => {
  try {
    const voyage = await Voyage.findById(req.params.id);

    if (!voyage) {
      return res.status(404).json({ error: 'Voyage non trouvé' });
    }

    if (voyage.status === 'annulé') {
      return res.status(400).json({ error: 'Ce voyage est déjà annulé' });
    }

    if (voyage.status === 'terminé') {
      return res.status(400).json({ error: 'Impossible d\'annuler un voyage terminé' });
    }

    if (voyage.dateVoyage < new Date()) {
      return res.status(400).json({ error: 'Impossible d\'annuler un voyage passé' });
    }

    await voyage.softDelete();
    await voyage.populate(['timeline', 'character']);

    console.log(`[VOYAGE CANCELLED] ID ${voyage._id} - ${voyage.timeline.name}`);

    res.json({
      message: 'Voyage annulé avec succès',
      voyage
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// PUT /api/v1/voyages/:id/terminer - Terminer un voyage (avec notation)
router.put('/:id/noter', async (req, res) => {
  try {
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'La note doit être entre 1 et 5' });
    }

    const voyage = await Voyage.findById(req.params.id);

    if (!voyage) {
      return res.status(404).json({ error: 'Voyage non trouvé' });
    }

    if (voyage.status !== 'terminé') {
      return res.status(400).json({ error: 'Seuls les voyages terminés peuvent être notés' });
    }

    voyage.rating = rating;
    await voyage.save();
    await voyage.populate(['timeline', 'character']);

    console.log(`[VOYAGE RATED] ID ${voyage._id} - Note: ${rating}/5`);

    res.json({
      message: 'Note enregistrée avec succès',
      voyage
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;