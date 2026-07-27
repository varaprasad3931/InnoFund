const Opportunity = require('../models/Opportunity');

const defaultOpportunities = [
  {
    name: 'Y Combinator (YC) Accelerator',
    type: 'Incubator',
    description: 'A 3-month startup accelerator program twice a year, investing $500,000 in early-stage startups and offering extensive founder network access.',
    focusIndustries: ['All', 'SaaS', 'AI', 'FinTech', 'BioTech', 'Consumer'],
    targetStages: ['Idea', 'Prototype', 'Pre-seed'],
    fundingRange: { min: 500000, max: 500000 },
    website: 'https://www.ycombinator.com'
  },
  {
    name: 'Techstars Accelerator Program',
    type: 'Incubator',
    description: 'An international accelerator program providing $120,000 in seed funding, mentorship, and lifelong network support to high-growth tech companies.',
    focusIndustries: ['All', 'Web3', 'B2B SaaS', 'FinTech', 'CleanTech'],
    targetStages: ['Prototype', 'Pre-seed', 'Seed'],
    fundingRange: { min: 120000, max: 120000 },
    website: 'https://www.techstars.com'
  },
  {
    name: 'Sequoia Capital Seed & Venture Fund',
    type: 'VC',
    description: 'Top-tier Venture Capital firm investing in legendary companies, targeting seed stage to growth. Focuses on tech, healthcare, and finance innovations.',
    focusIndustries: ['AI', 'FinTech', 'Enterprise SaaS', 'Web3', 'Cybersecurity'],
    targetStages: ['Seed', 'Series A+'],
    fundingRange: { min: 1000000, max: 15000000 },
    website: 'https://www.sequoiacap.com'
  },
  {
    name: 'Andreessen Horowitz (a16z)',
    type: 'VC',
    description: 'A stage-agnostic venture capital firm that invests in bold founders building the future, with specialized funds for AI, Crypto, Bio, and Games.',
    focusIndustries: ['AI', 'Web3', 'Gaming', 'BioTech', 'FinTech', 'Enterprise'],
    targetStages: ['Seed', 'Series A+'],
    fundingRange: { min: 500000, max: 20000000 },
    website: 'https://a16z.com'
  },
  {
    name: 'NSF SBIR Phase I Grant',
    type: 'Grant',
    description: 'The National Science Foundation Small Business Innovation Research program provides non-dilutive R&D funding for high-risk technological innovations.',
    focusIndustries: ['DeepTech', 'BioTech', 'Hardware', 'AI', 'Quantum', 'CleanTech'],
    targetStages: ['Idea', 'Prototype', 'Pre-seed'],
    fundingRange: { min: 250000, max: 275000 },
    website: 'https://seedfund.nsf.gov'
  },
  {
    name: 'NIH Bio-Tech Innovation Grant',
    type: 'Grant',
    description: 'National Institutes of Health funding supporting commercial research in biomedical technologies, pharmaceuticals, and digital health applications.',
    focusIndustries: ['BioTech', 'HealthTech', 'Medical Devices', 'Digital Health'],
    targetStages: ['Prototype', 'Pre-seed', 'Seed'],
    fundingRange: { min: 150000, max: 1000000 },
    website: 'https://sbir.nih.gov'
  },
  {
    name: 'Tech Coast Angels Group',
    type: 'VC',
    description: 'One of the largest angel investor networks in the US, providing early-stage capital, guidance, and validation to startup founders.',
    focusIndustries: ['All', 'FinTech', 'Consumer Tech', 'SaaS', 'E-commerce'],
    targetStages: ['Pre-seed', 'Seed'],
    fundingRange: { min: 50000, max: 1000000 },
    website: 'https://www.techcoastangels.com'
  },
  {
    name: 'Startup India Seed Fund Scheme',
    type: 'Government Scheme',
    description: 'Government scheme providing financial assistance to startups for proof of concept, prototype development, product trials, and market entry.',
    focusIndustries: ['All', 'Agriculture', 'Healthcare', 'EdTech', 'FinTech', 'SaaS'],
    targetStages: ['Idea', 'Prototype', 'Pre-seed'],
    fundingRange: { min: 15000, max: 70000 },
    website: 'https://www.startupindia.gov.in'
  },
  {
    name: 'Horizon Europe Innovation Grant',
    type: 'Government Scheme',
    description: 'European Union funding programme for research and innovation. Highly competitive grants for technological excellence and European scalability.',
    focusIndustries: ['DeepTech', 'CleanTech', 'AI', 'BioTech', 'Agriculture'],
    targetStages: ['Prototype', 'Seed', 'Series A+'],
    fundingRange: { min: 500000, max: 2500000 },
    website: 'https://ec.europa.eu/info/research-and-innovation_en'
  }
];

const seedOpportunities = async () => {
  try {
    const count = await Opportunity.countDocuments();
    if (count === 0) {
      console.log('No funding opportunities found. Seeding default database opportunities...');
      await Opportunity.insertMany(defaultOpportunities);
      console.log(`Successfully seeded ${defaultOpportunities.length} opportunities!`);
    } else {
      console.log(`Database already has ${count} opportunities. Skipping seeding.`);
    }
  } catch (error) {
    console.error(`Error seeding opportunities database: ${error.message}`);
  }
};

module.exports = seedOpportunities;
