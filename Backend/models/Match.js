const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  startup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Startup',
    required: true
  },
  opportunity: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Opportunity',
    required: true
  },
  matchScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  matchReason: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Matched', 'Applied', 'Accepted', 'Declined'],
    default: 'Matched'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to prevent duplicate matches for a startup-opportunity pair
matchSchema.index({ startup: 1, opportunity: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);
