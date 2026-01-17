const express = require('express');
const router = express.Router();
const Character = require('../models/Character');
const { checkTimeParadox } = require('../middlewares/timeParadox');

// GET /api/v1/characters - Lister tous les personnages
router.get('/', async (req, res) => {
  try {
    const { timeline, role } = req.query;
    const query = { virtualLock: null };

    if (timeline) query.timeline = timeline;
    if (role) query.role = role;

    const characters = await Character.find(query)
      .populate('timeline')
      .sort({ birthYear: 1 });

    res.json(characters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/v1/characters/:id - Récupérer un personnage
router.get('/:id', async (req, res) => {
  try {
    const character = await Character.findById(req.params.id)
      .populate('timeline');

    if (!character || character.virtualLock) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }

    res.json(character);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/v1/characters -- Créer un personnage
router.post('/', checkTimeParadox, async (req, res) => {
  try {
    const character = new Character(req.body);
    await character.save();
    await character.populate('timeline');
    
    console.log(`[CHARACTER CREATED] ${character.name} (${character.birthYear}-${character.deathYear || 'vivant'})`);
    res.status(201).json(character);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/v1/characters/:id - Soft delete
router.delete('/:id', async (req, res) => {
  try {
    const character = await Character.findById(req.params.id);
    if (!character || character.virtualLock) {
      return res.status(404).json({ error: 'Personnage non trouvé' });
    }

    await character.softDelete();
    console.log(`[CHARACTER DELETED] ${character.name}`);
    res.json({ message: 'Personnage supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;