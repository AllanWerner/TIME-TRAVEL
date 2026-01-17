const mongoose = require('mongoose');

const artefactSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre de l\'artefact est requis'],
    trim: true
  },
  discoveryYear: {
    type: Number,
    required: [true, 'L\'année de découverte est requise'],
    max: [new Date().getFullYear(), 'L\'année de découverte ne peut dépasser l\'année actuelle']
  },
  century: {
    type: Number
  },
  material: {
    type: String,
    enum: {
      values: ['pierre', 'métal', 'textile', 'papier', 'numérique'],
      message: '{VALUE} n\'est pas un matériau valide'
    },
    required: true
  },
  character: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Character'
  },
  timeline: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Timeline',
    required: [true, 'La timeline est requise']
  },
  value: {
    type: Number,
    min: [0, 'La valeur doit être >= 0'],
    max: [1000, 'La valeur doit être <= 1000'],
    required: true
  },
  virtualLock: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Hook pour calculer automatiquement le siècle
artefactSchema.pre('save', function(next) {
  this.century = Math.ceil(this.discoveryYear / 100);
  next();
});

// Index sur discoveryYear (tri décroissant)
artefactSchema.index({ discoveryYear: -1 });
artefactSchema.index({ timeline: 1 });
artefactSchema.index({ character: 1 });
artefactSchema.index({ century: 1 });

// Validation: artefact ne peut être associé à un personnage né après sa découverte
artefactSchema.pre('save', async function(next) {
  if (this.character) {
    const Character = mongoose.model('Character');
    const character = await Character.findById(this.character);
    
    if (!character) {
      throw new Error('Personnage non trouvé');
    }
    
    if (character.birthYear > this.discoveryYear) {
      throw new Error('Paradoxe temporel: le personnage est né après la découverte de l\'artefact');
    }
  }
  next();
});

// Soft delete
artefactSchema.methods.softDelete = function() {
  this.virtualLock = new Date();
  return this.save();
};

module.exports = mongoose.model('Artefact', artefactSchema);
