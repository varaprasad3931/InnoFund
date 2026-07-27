const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini API if key is available
let genAI = null;
if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

/**
 * Generate a complete startup evaluation report
 */
const evaluateStartupIdea = async (startupData) => {
  const { companyName, description, industry, stage, businessModel, fundingNeeded } = startupData;

  const prompt = `You are a professional venture capitalist and startup incubator director.
Analyze the following startup idea and provide a detailed assessment.
Startup Name: ${companyName}
Industry: ${industry}
Current Stage: ${stage}
Business Model: ${businessModel}
Funding Needed: $${fundingNeeded}
Description: ${description}

Return your evaluation STRICTLY as a JSON object with the following fields:
{
  "scores": {
    "innovation": <number 0-100>,
    "scalability": <number 0-100>,
    "viability": <number 0-100>,
    "financialReady": <number 0-100>,
    "marketPotential": <number 0-100>,
    "overall": <number 0-100, average of the above scores>
  },
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "weaknesses": ["weakness 1", "weakness 2", "weakness 3"],
  "risks": ["risk 1", "risk 2", "risk 3"],
  "recommendations": ["rec 1", "rec 2", "rec 3"]
}
Ensure the JSON is valid and contains no other text or code blocks outside the JSON.`;

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: { responseMimeType: "application/json" }
      });
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      return JSON.parse(responseText);
    } catch (error) {
      console.error('Gemini API Error, falling back to mock engine:', error.message);
    }
  }

  // Heuristic Fallback Engine
  return generateMockEvaluation(startupData);
};

/**
 * Get next question or feedback in simulated VC interview
 */
const getInterviewNextStep = async (startupData, transcript) => {
  const { companyName, description, industry, stage, businessModel } = startupData;
  const questionCount = transcript.length;

  // List of potential interview topics
  const topics = [
    { name: 'Problem & Customer Pain Point', defaultQuestion: 'Can you describe who your primary customer is, and what exact pain point they face that makes them pay for your solution?' },
    { name: 'Competitive Advantage / Moat', defaultQuestion: 'Who are your direct and indirect competitors, and what makes your startup uniquely positioned to win against them?' },
    { name: 'Go-To-Market & Growth Strategy', defaultQuestion: 'What is your customer acquisition strategy? How do you plan to scale this model cost-effectively?' },
    { name: 'Financial Model & Revenue Projections', defaultQuestion: 'How do you plan to generate revenue? What are the unit economics, and how will you deploy the capital you receive?' },
    { name: 'Team & Execution Capability', defaultQuestion: 'Why is your team the right one to solve this problem? What crucial technical or business skills do you possess?' }
  ];

  // If this is the start of the interview, return first question
  if (questionCount === 0) {
    return {
      feedback: 'Welcome to your simulated VC interview. I am Vance, a Venture Partner. Let us dive in.',
      nextQuestion: topics[0].defaultQuestion,
      isFinished: false,
      score: 100
    };
  }

  const lastTurn = transcript[questionCount - 1];
  const lastQuestion = lastTurn.question;
  const lastAnswer = lastTurn.answer;

  const prompt = `You are "Vance", a direct and professional Venture Capitalist.
Evaluate the founder's answer to your question.
Startup Details:
- Name: ${companyName}
- Industry: ${industry}
- Stage: ${stage}
- Business Model: ${businessModel}
- Description: ${description}

Last Question Asked: "${lastQuestion}"
Founder's Answer: "${lastAnswer}"

Return a JSON object evaluating this answer. If this was the ${questionCount}-th question (out of 4 questions), mark "isFinished": true. Otherwise, set "isFinished": false and provide a challenging "nextQuestion" focusing on ${topics[questionCount] ? topics[questionCount].name : 'next milestone'}.

Return format:
{
  "feedback": "Your constructive critique of their answer...",
  "score": <number 50-100 indicating answer quality>,
  "nextQuestion": "The next question you want to ask...",
  "isFinished": <boolean>
}
Ensure the JSON is valid and contains no other text or formatting.`;

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: { responseMimeType: "application/json" }
      });
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      return JSON.parse(responseText);
    } catch (error) {
      console.error('Gemini API Error, falling back to mock interview logic:', error.message);
    }
  }

  // Heuristic Fallback for Interview
  const isFinished = questionCount >= 4;
  
  // Grade the answer based on length and core terms
  let score = 70;
  if (lastAnswer.length > 100) score += 10;
  if (lastAnswer.length > 250) score += 10;
  const lowercaseAnswer = lastAnswer.toLowerCase();
  const keywords = ['revenue', 'saas', 'customer', 'growth', 'api', 'ai', 'scale', 'market', 'competitor', 'cost', 'users', 'margin'];
  let keywordHits = 0;
  keywords.forEach(kw => {
    if (lowercaseAnswer.includes(kw)) keywordHits++;
  });
  score += Math.min(10, keywordHits * 2);
  score = Math.min(100, score);

  let feedback = '';
  if (score >= 90) {
    feedback = `Excellent response. You provided specific details about your business model and scaling metrics. Your command over unit economics shows clear vision.`;
  } else if (score >= 75) {
    feedback = `Good answer. You outlined the core concept well, though I would like to see more quantitative details. Think about how you'll scale the customer acquisition process.`;
  } else {
    feedback = `Your answer is a bit brief. In a real pitch, VCs want to hear hard numbers, customer validation, and clear evidence of a repeatable sales model. Make sure you quantify your assertions.`;
  }

  const nextQuestion = isFinished ? '' : topics[questionCount].defaultQuestion;

  return {
    feedback,
    score,
    nextQuestion,
    isFinished
  };
};

/**
 * Fallback Mock Evaluation Generator using simple heuristics
 */
function generateMockEvaluation(data) {
  const { companyName, description, industry, stage, businessModel, fundingNeeded } = data;
  const desc = description.toLowerCase();

  // Establish base scores based on stage
  let baseScore = 65;
  if (stage === 'Prototype') baseScore = 72;
  if (stage === 'Pre-seed') baseScore = 78;
  if (stage === 'Seed') baseScore = 84;
  if (stage === 'Series A+') baseScore = 90;

  // Add modifiers based on descriptions
  let innovation = Math.min(100, Math.floor(baseScore + (desc.includes('ai') || desc.includes('artificial') || desc.includes('machine learning') ? 12 : 3) + Math.random() * 5));
  let scalability = Math.min(100, Math.floor(baseScore + (desc.includes('scale') || desc.includes('cloud') || businessModel.toLowerCase().includes('saas') ? 10 : 2) + Math.random() * 5));
  let viability = Math.min(100, Math.floor(baseScore + (desc.includes('revenue') || desc.includes('customer') || desc.includes('sales') ? 8 : -2) + Math.random() * 5));
  let financialReady = Math.min(100, Math.floor(baseScore - (fundingNeeded > 10000000 && stage === 'Idea' ? 15 : 0) + (desc.includes('financial') || desc.includes('profit') ? 7 : 0) + Math.random() * 5));
  let marketPotential = Math.min(100, Math.floor(baseScore + (desc.includes('market') || desc.includes('global') || desc.includes('billion') ? 9 : 3) + Math.random() * 5));

  const overall = Math.round((innovation + scalability + viability + financialReady + marketPotential) / 5);

  const industryClean = industry || 'Tech';

  const strengths = [
    `Strong alignment with high-growth sectors, specifically addressing ${industryClean} opportunities.`,
    `A clearly articulated business model utilizing ${businessModel}.`,
    `Demonstrated understanding of technological solutions to current manual constraints.`
  ];

  const weaknesses = [
    `The proposal currently lacks a detailed financial forecast mapping the utility of the requested $${fundingNeeded}.`,
    `Customer acquisition costs (CAC) and lifetime value (LTV) assumptions are not fully addressed.`,
    `Implementation risk during the transition from the current stage (${stage}) to full-scale rollout.`
  ];

  const risks = [
    `Market entry risks due to established legacy competitors in the ${industryClean} space.`,
    `Regulatory compliance risk if handling sensitive customer financial or personal data.`,
    `Funding mismatch risk if key milestones are not reached before capital depletion.`
  ];

  const recommendations = [
    `Develop a 3-year granular financial projection to show precisely how the $${fundingNeeded} will be allocated.`,
    `Conduct further customer validation interviews to refine the value proposition and establish product-market fit.`,
    `Design a robust intellectual property (IP) strategy to defend your business model or technology from fast-followers.`
  ];

  return {
    scores: {
      innovation,
      scalability,
      viability,
      financialReady,
      marketPotential,
      overall
    },
    strengths,
    weaknesses,
    risks,
    recommendations
  };
}

module.exports = {
  evaluateStartupIdea,
  getInterviewNextStep
};
