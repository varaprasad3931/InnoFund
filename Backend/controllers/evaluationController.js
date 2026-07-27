const Evaluation = require('../models/Evaluation');
const Startup = require('../models/Startup');
const Opportunity = require('../models/Opportunity');
const Match = require('../models/Match');
const { evaluateStartupIdea, getInterviewNextStep } = require('../utils/aiService');

// @desc    Run initial AI evaluation for founder's startup
// @route   POST /api/evaluation/evaluate
// @access  Private/Founder
exports.runInitialEvaluation = async (req, res) => {
  try {
    const startup = await Startup.findOne({ founder: req.user.id });
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Please create a startup profile before running an evaluation' });
    }

    // Run AI Evaluation
    const evaluationResults = await evaluateStartupIdea(startup);

    // Save or update evaluation
    let evaluation = await Evaluation.findOne({ startup: startup._id });

    if (evaluation) {
      evaluation.ideaDescription = startup.description;
      evaluation.scores = evaluationResults.scores;
      evaluation.strengths = evaluationResults.strengths;
      evaluation.weaknesses = evaluationResults.weaknesses;
      evaluation.risks = evaluationResults.risks;
      evaluation.recommendations = evaluationResults.recommendations;
      await evaluation.save();
    } else {
      evaluation = await Evaluation.create({
        startup: startup._id,
        founder: req.user.id,
        ideaDescription: startup.description,
        scores: evaluationResults.scores,
        strengths: evaluationResults.strengths,
        weaknesses: evaluationResults.weaknesses,
        risks: evaluationResults.risks,
        recommendations: evaluationResults.recommendations,
        interviewTranscript: [],
        interviewCompleted: false
      });
    }

    // Trigger Opportunity Matching automatically
    await runOpportunityMatching(startup, evaluation.scores.overall);

    res.json({
      success: true,
      message: 'AI Evaluation completed successfully and funding options matched!',
      data: evaluation
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Start or continue VC Interview
// @route   POST /api/evaluation/interview
// @access  Private/Founder
exports.startOrContinueVCInterview = async (req, res) => {
  try {
    const { answer } = req.body;
    const startup = await Startup.findOne({ founder: req.user.id });
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup profile not found' });
    }

    let evaluation = await Evaluation.findOne({ startup: startup._id });
    if (!evaluation) {
      // Create empty evaluation draft if none exists
      evaluation = await Evaluation.create({
        startup: startup._id,
        founder: req.user.id,
        ideaDescription: startup.description,
        interviewTranscript: [],
        interviewCompleted: false
      });
    }

    let transcript = evaluation.interviewTranscript;

    // SCENARIO 1: Initialize Interview
    if (req.body.action === 'start') {
      evaluation.interviewTranscript = [];
      evaluation.interviewCompleted = false;
      
      const step = await getInterviewNextStep(startup, []);
      
      evaluation.interviewTranscript.push({
        question: step.nextQuestion,
        answer: '',
        feedback: ''
      });
      await evaluation.save();

      return res.json({
        success: true,
        message: 'VC Interview started',
        data: {
          feedback: step.feedback,
          nextQuestion: step.nextQuestion,
          isFinished: false,
          transcript: evaluation.interviewTranscript
        }
      });
    }

    // SCENARIO 2: Process Answer
    if (transcript.length === 0) {
      return res.status(400).json({ success: false, message: 'Interview has not started. Use action: "start"' });
    }

    const currentTurnIndex = transcript.length - 1;
    if (transcript[currentTurnIndex].answer !== '') {
      return res.status(400).json({ success: false, message: 'Already answered the current question. Waiting for next question.' });
    }

    // Update answer
    transcript[currentTurnIndex].answer = answer || 'No answer provided.';

    // Evaluate answer and get next step
    const step = await getInterviewNextStep(startup, transcript);

    // Save feedback and score for current answer
    transcript[currentTurnIndex].feedback = step.feedback;
    transcript[currentTurnIndex].score = step.score;

    if (step.isFinished) {
      evaluation.interviewCompleted = true;
      
      // Re-calculate scores: boost/adjust readiness based on interview performance
      const avgInterviewScore = transcript.reduce((acc, curr) => acc + (curr.score || 80), 0) / transcript.length;
      
      // Update overall readiness score with interview weight (30% weight to interview, 70% to initial concept)
      if (evaluation.scores && evaluation.scores.overall) {
        evaluation.scores.financialReady = Math.round(evaluation.scores.financialReady * 0.7 + avgInterviewScore * 0.3);
        evaluation.scores.viability = Math.round(evaluation.scores.viability * 0.7 + avgInterviewScore * 0.3);
        evaluation.scores.overall = Math.round(
          (evaluation.scores.innovation + 
           evaluation.scores.scalability + 
           evaluation.scores.viability + 
           evaluation.scores.financialReady + 
           evaluation.scores.marketPotential) / 5
        );
      } else {
        // Fallback if initial evaluation wasn't run
        evaluation.scores = {
          innovation: 70,
          scalability: 70,
          viability: Math.round(avgInterviewScore),
          financialReady: Math.round(avgInterviewScore),
          marketPotential: 70,
          overall: Math.round(70 * 0.6 + avgInterviewScore * 0.4)
        };
      }
    } else {
      // Push next question to transcript
      transcript.push({
        question: step.nextQuestion,
        answer: '',
        feedback: ''
      });
    }

    evaluation.interviewTranscript = transcript;
    await evaluation.save();

    res.json({
      success: true,
      message: step.isFinished ? 'VC Interview completed successfully!' : 'Answer evaluated, proceeding to next question',
      data: {
        feedback: step.feedback,
        nextQuestion: step.nextQuestion,
        isFinished: step.isFinished,
        transcript: evaluation.interviewTranscript,
        scores: evaluation.scores
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get current user's evaluation report
// @route   GET /api/evaluation/me
// @access  Private/Founder
exports.getMyEvaluation = async (req, res) => {
  try {
    const startup = await Startup.findOne({ founder: req.user.id });
    if (!startup) {
      return res.status(404).json({ success: false, message: 'Startup profile not found' });
    }

    const evaluation = await Evaluation.findOne({ startup: startup._id });
    if (!evaluation) {
      return res.status(404).json({ success: false, message: 'No AI evaluation report found. Run evaluation first.' });
    }

    res.json({ success: true, data: evaluation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get startup evaluation by Startup ID (For investors)
// @route   GET /api/evaluation/startup/:startupId
// @access  Private
exports.getEvaluationByStartupId = async (req, res) => {
  try {
    const evaluation = await Evaluation.findOne({ startup: req.params.startupId });
    if (!evaluation) {
      return res.status(404).json({ success: false, message: 'No evaluation report found for this startup' });
    }
    res.json({ success: true, data: evaluation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Opportunity Matcher Algorithm helper
 */
async function runOpportunityMatching(startup, overallScore) {
  const opportunities = await Opportunity.find();
  const startupIndustry = startup.industry.toLowerCase();
  const startupStage = startup.stage;
  const fundingNeeded = startup.fundingNeeded;

  for (const opp of opportunities) {
    let matchScore = 40; // Base score
    let matchReasons = [];

    // 1. Industry Fit
    const industryMatched = opp.focusIndustries.some(ind => {
      const i = ind.toLowerCase();
      return startupIndustry.includes(i) || i.includes(startupIndustry);
    }) || opp.focusIndustries.includes('All') || opp.focusIndustries.includes('General');

    if (industryMatched) {
      matchScore += 25;
      matchReasons.push(`Strong alignment with the opportunity's sector focus (${opp.focusIndustries.join(', ')}).`);
    } else {
      matchScore -= 10;
    }

    // 2. Stage Fit
    const stageMatched = opp.targetStages.includes(startupStage) || opp.targetStages.includes('All');
    if (stageMatched) {
      matchScore += 20;
      matchReasons.push(`Matches target development stage (${startupStage}).`);
    } else {
      matchScore -= 5;
    }

    // 3. Funding Fit
    const withinRange = fundingNeeded >= opp.fundingRange.min && fundingNeeded <= opp.fundingRange.max;
    if (withinRange) {
      matchScore += 15;
      matchReasons.push(`Startup funding request of $${fundingNeeded.toLocaleString()} is within their investment range of $${opp.fundingRange.min.toLocaleString()} - $${opp.fundingRange.max.toLocaleString()}.`);
    } else if (fundingNeeded < opp.fundingRange.min) {
      matchScore += 5;
      matchReasons.push(`Startup funding request is lower than their typical minimum size, which might allow for flexible terms.`);
    } else {
      matchScore -= 10;
    }

    // 4. Quality readiness adjustment
    if (overallScore > 80) {
      matchScore += 10;
      matchReasons.push(`High Investment Readiness score (${overallScore}%) boosts suitability.`);
    } else if (overallScore < 60) {
      matchScore -= 10;
    }

    // Capping
    matchScore = Math.max(30, Math.min(99, matchScore));
    const rationale = matchReasons.length > 0 
      ? matchReasons.join(' ') 
      : `Broad sector match with average alignment to investment criteria.`;

    // Save or update match
    await Match.findOneAndUpdate(
      { startup: startup._id, opportunity: opp._id },
      {
        $set: {
          matchScore,
          matchReason: rationale,
          status: 'Matched'
        }
      },
      { upsert: true, new: true }
    );
  }
}
