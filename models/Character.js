const mongoose = require('mongoose');

const characterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Le nom du personnage est requis'],
    trim: true
  },
  birthYear: {
    type: Number,
    required: [true, 'L\'année de naissance est requise'],
    validate: {
      validator: function(value) {
        if (this.deathYear) {
          return value <= this.deathYear;
        }
        return true;
      },
      message: 'L\'année de naissance doit être <= à l\'année de décès'
    }
  },
  deathYear: {
    type: Number,
    validate: {
      validator: function(value) {
        return value >= this.birthYear;
      },
      message: 'L\'année de décès doit être >= à l\'année de naissance'
    }
  },
  timeline: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Timeline',
    required: [true, 'La timeline est requise']
  },
  role: {
    type: String,
    enum: {
      values: ['souverain', 'scientifique', 'artiste', 'explorateur', 'révolutionnaire'],
      message: '{VALUE} n\'est pas un rôle valide'
    },
    required: true
  },
  importanceScore: {
    type: Number,
    required: true,
    min: [1, 'Le score d\'importance doit être >= 1'],
    max: [100, 'Le score d\'importance doit être <= 100']
  },
  virtualLock: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Index composé timeline + birthYear
characterSchema.index({ timeline: 1, birthYear: 1 });
characterSchema.index({ importanceScore: -1 });
characterSchema.index({ role: 1 });

// Virtual pour l'âge
characterSchema.virtual('age').get(function() {
  if (this.deathYear) {
    return this.deathYear - this.birthYear;
  }
  return null;
});

// Méthode pour soft delete
characterSchema.methods.softDelete = function() {
  this.virtualLock = new Date();
  return this.save();
};

// Validation asynchrone: vérifier que le personnage appartient à la timeline
characterSchema.pre('save', async function(next) {
  if (this.isModified('timeline') || this.isModified('birthYear')) {
    const Timeline = mongoose.model('Timeline');
    const timeline = await Timeline.findById(this.timeline);
    
    if (!timeline) {
      throw new Error('Timeline non trouvée');
    }
    
    if (this.birthYear < timeline.startYear || this.birthYear > timeline.endYear) {
      throw new Error(`Le personnage doit être né entre ${timeline.startYear} et ${timeline.endYear}`);
    }
  }
  next();
});

characterSchema.set('toJSON', { virtuals: true });
characterSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Character', characterSchema);