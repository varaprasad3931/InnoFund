const Opportunity = require('../models/Opportunity');
const Match = require('../models/Match');
const Startup = require('../models/Startup');

// @desc    Get all opportunities
// @route   GET /api/opportunity
// @access  Private
exports.getAllOpportunities = async (req, res) => {
  try {
    const opportunities = await Opportunity.find();
    res.json({ success: true, count: opportunities.length, data: opportunities });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get matched opportunities for current startup
// @route   GET /api/opportunity/matches
// @access  Private/Founder
exports.getMyMatches = async (req, res) => {
  try {
    const startup = await Startup.findOne({ founder: req.user.id });
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup profile not found. Please create one to view matches.' });
    }

    const matches = await Match.find({ startup: startup._id })
      .populate('opportunity')
      .sort({ matchScore: -1 });

    res.json({ success: true, count: matches.length, data: matches });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new opportunity (Admin only)
// @route   POST /api/opportunity
// @access  Private/Admin
exports.createOpportunity = async (req, res) => {
  try {
    const { name, type, description, focusIndustries, targetStages, fundingRange, website } = req.body;

    const opportunity = await Opportunity.create({
      name,
      type,
      description,
      focusIndustries,
      targetStages,
      fundingRange,
      website
    });

    res.status(201).json({ success: true, message: 'Opportunity created successfully', data: opportunity });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update match status (e.g. applied)
// @route   PUT /api/opportunity/match/:matchId
// @access  Private/Founder
exports.updateMatchStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Matched', 'Applied', 'Accepted', 'Declined'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    let match = await Match.findById(req.params.matchId);
    if (!match) {
      return res.status(404).json({ success: false, message: 'Match not found' });
    }

    // Verify ownership
    const startup = await Startup.findById(match.startup);
    if (!startup || startup.founder.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to modify this match' });
    }

    match.status = status;
    await match.save();

    res.json({ success: true, message: `Status updated to ${status}`, data: match });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
