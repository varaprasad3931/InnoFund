const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema({
  startup: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Startup',
    required: true
  },
  founder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  ideaDescription: {
    type: String,
    required: true
  },
  scores: {
    innovation: { type: Number, default: 0 },
    scalability: { type: Number, default: 0 },
    viability: { type: Number, default: 0 },
    financialReady: { type: Number, default: 0 },
    marketPotential: { type: Number, default: 0 },
    overall: { type: Number, default: 0 }
  },
  strengths: [String],
  weaknesses: [String],
  risks: [String],
  recommendations: [String],
  interviewTranscript: [
    {
      question: String,
      answer: String,
      feedback: String,
      score: Number // score for individual answer
    }
  ],
  interviewCompleted: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Evaluation', evaluationSchema);
