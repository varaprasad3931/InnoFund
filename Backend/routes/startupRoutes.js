const express = require('express');
const router = express.Router();
const { getMyStartup, createOrUpdateStartup, getAllStartups, getStartupById } = require('../controllers/startupController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorize('founder'), createOrUpdateStartup)
  .get(protect, authorize('investor', 'admin'), getAllStartups);

router.get('/me', protect, authorize('founder'), getMyStartup);
router.get('/:id', protect, getStartupById);

module.exports = router;
