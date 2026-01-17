const express = require('express');
const router = express.Router();
const Timeline = require('../models/Timeline');

// GET /api/v1/timelines -- Lister toutes les timelines actives
router.get('/', async (req, res) => {
  try {
    const timelines = await Timeline.findActive();
    res.json(timelines);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/v1/timelines/:id - Récupérer une timeline
router.get('/:id', async (req, res) => {
  try {
    const timeline = await Timeline.findById(req.params.id);
    if (!timeline || timeline.virtualLock) {
      return res.status(404).json({ error: 'Timeline non trouvée' });
    }
    res.json(timeline);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/v1/timelines - Créer une timeline
router.post('/', async (req, res) => {
  try {
    const timeline = new Timeline(req.body);
    await timeline.save();
    console.log(`[TIMELINE CREATED] ${timeline.name} (${timeline.startYear}-${timeline.endYear})`);
    res.status(201).json(timeline);
  } catch (error) {
    if (error.code === 11000) {
      res.status(409).json({ error: 'Une timeline avec ce nom existe déjà' });
    } else {
      res.status(400).json({ error: error.message });
    }
  }
});

// DELETE /api/v1/timelines/:id - Soft delete d'une timeline
router.delete('/:id', async (req, res) => {
  try {
    const timeline = await Timeline.findById(req.params.id);
    if (!timeline || timeline.virtualLock) {
      return res.status(404).json({ error: 'Timeline non trouvée' });
    }

    await timeline.softDelete();
    console.log(`[TIMELINE DELETED] ${timeline.name}`);
    res.json({ message: 'Timeline supprimée avec succès' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;