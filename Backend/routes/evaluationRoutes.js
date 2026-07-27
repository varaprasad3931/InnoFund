const express = require('express');
const router = express.Router();
const { runInitialEvaluation, startOrContinueVCInterview, getMyEvaluation, getEvaluationByStartupId } = require('../controllers/evaluationController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/evaluate', protect, authorize('founder'), runInitialEvaluation);
router.post('/interview', protect, authorize('founder'), startOrContinueVCInterview);
router.get('/me', protect, getMyEvaluation);
router.get('/startup/:startupId', protect, getEvaluationByStartupId);

module.exports = router;
