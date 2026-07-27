const mongoose = require('mongoose');

const startupSchema = new mongoose.Schema({
  founder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  companyName: {
    type: String,
    required: [true, 'Please add a company name'],
    trim: true
  },
  tagline: {
    type: String,
    required: [true, 'Please add a tagline'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please add a description']
  },
  industry: {
    type: String,
    required: [true, 'Please add an industry/sector'],
    trim: true
  },
  stage: {
    type: String,
    enum: ['Idea', 'Prototype', 'Pre-seed', 'Seed', 'Series A+'],
    default: 'Idea'
  },
  fundingNeeded: {
    type: Number,
    required: [true, 'Please add funding needed in USD']
  },
  teamSize: {
    type: Number,
    default: 1
  },
  businessModel: {
    type: String,
    required: [true, 'Please specify the business model (e.g. SaaS, B2B, Marketplace)']
  },
  competitors: {
    type: String,
    default: 'N/A'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Startup', startupSchema);
