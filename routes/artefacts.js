const express = require('express');
const router = express.Router();
const Artefact = require('../models/Artefact');

// GET /api/v1/artefacts -- Lister tous les artefacts
router.get('/', async (req, res) => {
  try {
    const { timeline, material, century } = req.query;
    const query = { virtualLock: null };

    if (timeline) query.timeline = timeline;
    if (material) query.material = material;
    if (century) query.century = parseInt(century);

    const artefacts = await Artefact.find(query)
      .populate('timeline')
      .populate('character')
      .sort({ discoveryYear: -1 });

    res.json(artefacts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/v1/artefacts/:id - Récupérer un artefact
router.get('/:id', async (req, res) => {
  try {
    const artefact = await Artefact.findById(req.params.id)
      .populate('timeline')
      .populate('character');

    if (!artefact || artefact.virtualLock) {
      return res.status(404).json({ error: 'Artefact non trouvé' });
    }

    res.json(artefact);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/v1/artefacts - Créer un artefact
router.post('/', async (req, res) => {
  try {
    const artefact = new Artefact(req.body);
    await artefact.save();
    await artefact.populate(['timeline', 'character']);
    
    console.log(`[ARTEFACT CREATED] ${artefact.title} (${artefact.discoveryYear}, Siècle ${artefact.century})`);
    res.status(201).json(artefact);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});


// DELETE /api/v1/artefacts/:id - Soft delete
router.delete('/:id', async (req, res) => {
  try {
    const artefact = await Artefact.findById(req.params.id);
    if (!artefact || artefact.virtualLock) {
      return res.status(404).json({ error: 'Artefact non trouvé' });
    }

    await artefact.softDelete();
    console.log(`[ARTEFACT DELETED] ${artefact.title}`);
    res.json({ message: 'Artefact supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;