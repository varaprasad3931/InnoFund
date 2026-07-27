const mongoose = require('mongoose');

const opportunitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['VC', 'Grant', 'Incubator', 'Government Scheme'],
    required: true
  },
  description: {
    type: String,
    required: true
  },
  focusIndustries: [String],
  targetStages: [String],
  fundingRange: {
    min: { type: Number, default: 0 },
    max: { type: Number, default: 0 }
  },
  website: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Opportunity', opportunitySchema);
