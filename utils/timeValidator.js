const Timeline = require('../models/Timeline');
const Character = require('../models/Character');

// - Fonctions de validation temporelle
const validateYearInTimeline = async (year, timelineId) => {
  const timeline = await Timeline.findById(timelineId);
  if (!timeline) {
    throw new Error('Timeline non trouvée');
  }

  if (year < timeline.startYear || year > timeline.endYear) {
    throw new Error(`L'année ${year} n'est pas dans la période ${timeline.startYear}-${timeline.endYear}`);
  }

  return true;
};

// - Vérification des paradoxes temporels
const validateArtefactCharacterCoherence = async (discoveryYear, characterId) => {
  if (!characterId) return true;

  const character = await Character.findById(characterId);
  if (!character) {
    throw new Error('Personnage non trouvé');
  }

  if (character.birthYear > discoveryYear) {
    throw new Error('Paradoxe temporel: le personnage est né après la découverte de l\'artefact');
  }

  return true;
};

// - Calculs de siècles et périodes
const calculateCentury = (year) => {
  return Math.ceil(year / 100);
};


module.exports = {validateYearInTimeline, validateArtefactCharacterCoherence, calculateCentury};
