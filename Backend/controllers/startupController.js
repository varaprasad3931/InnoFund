const Startup = require('../models/Startup');

// @desc    Get current user's startup profile
// @route   GET /api/startup/me
// @access  Private/Founder
exports.getMyStartup = async (req, res) => {
  try {
    const startup = await Startup.findOne({ founder: req.user.id });
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup profile not found for this user' });
    }
    res.json({ success: true, data: startup });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create or update startup profile
// @route   POST /api/startup
// @access  Private/Founder
exports.createOrUpdateStartup = async (req, res) => {
  try {
    const { companyName, tagline, description, industry, stage, fundingNeeded, teamSize, businessModel, competitors } = req.body;

    const startupFields = {
      founder: req.user.id,
      companyName,
      tagline,
      description,
      industry,
      stage,
      fundingNeeded,
      teamSize,
      businessModel,
      competitors
    };

    let startup = await Startup.findOne({ founder: req.user.id });

    if (startup) {
      // Update
      startup = await Startup.findOneAndUpdate(
        { founder: req.user.id },
        { $set: startupFields },
        { new: true, runValidators: true }
      );
      return res.json({ success: true, message: 'Startup profile updated successfully', data: startup });
    }

    // Create
    startup = await Startup.create(startupFields);
    res.status(201).json({ success: true, message: 'Startup profile created successfully', data: startup });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all startups (For investors & admins)
// @route   GET /api/startup
// @access  Private/Investor/Admin
exports.getAllStartups = async (req, res) => {
  try {
    const startups = await Startup.find().populate('founder', 'name email');
    res.json({ success: true, count: startups.length, data: startups });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get startup by ID
// @route   GET /api/startup/:id
// @access  Private
exports.getStartupById = async (req, res) => {
  try {
    const startup = await Startup.findById(req.params.id).populate('founder', 'name email');
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup not found' });
    }
    res.json({ success: true, data: startup });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
