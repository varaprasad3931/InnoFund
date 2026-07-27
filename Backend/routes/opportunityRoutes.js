const express = require('express');
const router = express.Router();
const { getAllOpportunities, getMyMatches, createOpportunity, updateMatchStatus } = require('../controllers/opportunityController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getAllOpportunities)
  .post(protect, authorize('admin'), createOpportunity);

router.get('/matches', protect, authorize('founder'), getMyMatches);
router.put('/match/:matchId', protect, authorize('founder'), updateMatchStatus);

module.exports = router;
