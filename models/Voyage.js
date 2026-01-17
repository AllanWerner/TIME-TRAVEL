mongoose = require('mongoose');

const voyageSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'utilisateur est requis']
  },
  timeline: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Timeline',
    required: [true, 'La timeline est requise']
  },
  character: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Character',
    required: [true, 'Le personnage est requis']
  },
  dateVoyage: {
    type: Date,
    required: [true, 'La date du voyage est requise'],
    validate: {
      validator: function(value) {
        return value >= new Date();
      },
      message: 'La date du voyage doit être dans le futur'
    }
  },
  status: {
    type: String,
    enum: ['programmé', 'terminé', 'annulé'],
    default: 'programmé'
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  virtualLock: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index pour optimiser les recherches
voyageSchema.index({ user: 1, status: 1 });
voyageSchema.index({ timeline: 1 });
voyageSchema.index({ dateVoyage: 1 });
voyageSchema.index({ createdAt: -1 });

// Soft delete
voyageSchema.methods.softDelete = function() {
  this.status = 'annulé';
  this.virtualLock = new Date();
  return this.save();
};

// Validation: vérifier la cohérence timeline/character
voyageSchema.pre('save', async function(next) {
  if (this.isNew || this.isModified('timeline') || this.isModified('character')) {
    const Character = mongoose.model('Character');
    const character = await Character.findById(this.character);
    
    if (!character) {
      throw new Error('Personnage non trouvé');
    }
    
    if (character.timeline.toString() !== this.timeline.toString()) {
      throw new Error('Le personnage n\'appartient pas à cette timeline');
    }
  }
  next();
});

module.exports = mongoose.model('Voyage', voyageSchema);