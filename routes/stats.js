express = require('express');
const router = express.Router();
const Character = require('../models/Character');
const Artefact = require('../models/Artefact');
const Timeline = require('../models/Timeline');
const Voyage = require('../models/Voyage');

// GET /api/v1/stats/densiteTemporelle - Densité par siècle
router.get('/densiteTemporelle', async (req, res) => {
  try {
    // Agrégation pour compter personnages et artefacts par siècle
    const charactersByCentury = await Character.aggregate([
      {
        $match: { virtualLock: null }
      },
      {
        $group: {
          _id: { $ceil: { $divide: ['$birthYear', 100] } },
          count: { $sum: 1 },
          avgImportance: { $avg: '$importanceScore' }
        }
      },
      {
        $sort: { _id: 1 }
      },
      {
        $project: {
          _id: 0,
          century: '$_id',
          personnages: '$count',
          importanceMoyenne: { $round: ['$avgImportance', 2] }
        }
      }
    ]);

    const artefactsByCentury = await Artefact.aggregate([
      {
        $match: { virtualLock: null }
      },
      {
        $group: {
          _id: '$century',
          count: { $sum: 1 },
          avgValue: { $avg: '$value' }
        }
      },
      {
        $sort: { _id: 1 }
      },
      {
        $project: {
          _id: 0,
          century: '$_id',
          artefacts: '$count',
          valeurMoyenne: { $round: ['$avgValue', 2] }
        }
      }
    ]);

    // Moyenne d'importance par timeline
    const importanceByTimeline = await Character.aggregate([
      {
        $match: { virtualLock: null }
      },
      {
        $group: {
          _id: '$timeline',
          avgImportance: { $avg: '$importanceScore' },
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'timelines',
          localField: '_id',
          foreignField: '_id',
          as: 'timeline'
        }
      },
      {
        $unwind: '$timeline'
      },
      {
        $project: {
          _id: 0,
          timelineId: '$_id',
          timelineName: '$timeline.name',
          personnages: '$count',
          importanceMoyenne: { $round: ['$avgImportance', 2] }
        }
      },
      {
        $sort: { importanceMoyenne: -1 }
      }
    ]);

    res.json({
      densiteParSiecle: {
        personnages: charactersByCentury,
        artefacts: artefactsByCentury
      },
      importanceByTimeline
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/v1/stats/topPersonnages - Top 10 personnages
router.get('/topPersonnages', async (req, res) => {
  try {
    const topCharacters = await Character.aggregate([
      {
        $match: { virtualLock: null }
      },
      {
        $lookup: {
          from: 'artefacts',
          localField: '_id',
          foreignField: 'character',
          as: 'artefacts'
        }
      },
      {
        $lookup: {
          from: 'timelines',
          localField: 'timeline',
          foreignField: '_id',
          as: 'timeline'
        }
      },
      {
        $unwind: '$timeline'
      },
      {
        $addFields: {
          nombreArtefacts: { $size: '$artefacts' },
          age: {
            $cond: {
              if: { $ne: ['$deathYear', null] },
              then: { $subtract: ['$deathYear', '$birthYear'] },
              else: null
            }
          }
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          birthYear: 1,
          deathYear: 1,
          age: 1,
          role: 1,
          importanceScore: 1,
          nombreArtefacts: 1,
          timeline: {
            _id: '$timeline._id',
            name: '$timeline.name',
            era: '$timeline.era'
          }
        }
      },
      {
        $sort: { importanceScore: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.json({
      total: topCharacters.length,
      personnages: topCharacters
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/v1/stats/voyagesPopulaires - Timelines populaires
router.get('/voyagesPopulaires', async (req, res) => {
  try {
    const timelineStats = await Voyage.aggregate([
      {
        $match: {
          virtualLock: null
        }
      },
      {
        $group: {
          _id: '$timeline',
          totalReservations: { $sum: 1 },
          voyagesTermines: {
            $sum: { $cond: [{ $eq: ['$status', 'terminé'] }, 1, 0] }
          },
          voyagesProgrammes: {
            $sum: { $cond: [{ $eq: ['$status', 'programmé'] }, 1, 0] }
          },
          voyagesAnnules: {
            $sum: { $cond: [{ $eq: ['$status', 'annulé'] }, 1, 0] }
          },
          ratings: {
            $push: {
              $cond: [
                { $ne: ['$rating', null] },
                '$rating',
                '$$REMOVE'
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'timelines',
          localField: '_id',
          foreignField: '_id',
          as: 'timeline'
        }
      },
      {
        $unwind: '$timeline'
      },
      {
        $addFields: {
          avgRating: { $avg: '$ratings' },
          tauxSatisfaction: {
            $cond: {
              if: { $eq: [{ $size: '$ratings' }, 0] },
              then: null,
              else: {
                $multiply: [
                  { $divide: [{ $avg: '$ratings' }, 5] },
                  100
                ]
              }
            }
          }
        }
      },
      {
        $project: {
          _id: 0,
          timelineId: '$_id',
          timelineName: '$timeline.name',
          era: '$timeline.era',
          periode: {
            debut: '$timeline.startYear',
            fin: '$timeline.endYear'
          },
          statistiques: {
            totalReservations: '$totalReservations',
            termines: '$voyagesTermines',
            programmes: '$voyagesProgrammes',
            annules: '$voyagesAnnules',
            noteMoyenne: { $round: ['$avgRating', 2] },
            tauxSatisfaction: { $round: ['$tauxSatisfaction', 1] }
          }
        }
      },
      {
        $sort: { 'statistiques.totalReservations': -1 }
      }
    ]);

    res.json({
      total: timelineStats.length,
      timelines: timelineStats
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;