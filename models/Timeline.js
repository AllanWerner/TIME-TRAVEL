const mongoose = require('mongoose');

const timelineSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom de la timeline est requis'],
    unique: true,
    trim: true
  },
  startYear: {
    type: Number,
    required: [true, 'L\'année de début est requise'],
    min: [-3000, 'L\'année de début ne peut être avant -3000'],
    max: [2024, 'L\'année de début ne peut dépasser 2024']
  },
  endYear: {
    type: Number,
    required: [true, 'L\'année de fin est requise'],
    validate: {
      validator: function(value) {
        return value >= this.startYear;
      },
      message: 'L\'année de fin doit être >= à l\'année de début'
    }
  },
  era: {
    type: String,
    enum: {
      values: ['Antiquité', 'Moyen-Âge', 'Renaissance', 'Moderne', 'Contemporain'],
      message: '{VALUE} n\'est pas une ère valide'
    },
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  virtualLock: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index composé pour les timelines actives
timelineSchema.index({ name: 1 }, { 
  unique: true, 
  partialFilterExpression: { virtualLock: null } 
});

timelineSchema.index({ startYear: 1, endYear: 1 });
timelineSchema.index({ era: 1 });

// Méthode statique pour récupérer les timelines actives
timelineSchema.statics.findActive = function() {
  return this.find({ 
    isActive: true, 
    virtualLock: null 
  });
};

// Soft delete
timelineSchema.methods.softDelete = function() {
  this.virtualLock = new Date();
  return this.save();
};

// Virtual pour la durée
timelineSchema.virtual('duration').get(function() {
  return this.endYear - this.startYear;
});

timelineSchema.set('toJSON', { virtuals: true });
timelineSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Timeline', timelineSchema);