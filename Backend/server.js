const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const seedOpportunities = require('./scripts/seedOpportunities');

// Load environment configurations
dotenv.config();

// Connect to MongoDB Database
connectDB().then(() => {
  // Seed Database with opportunities
  seedOpportunities();
});

const app = express();

// Standard Middlewares
app.use(cors({
  origin: '*', // Allow all origins for development and ease of testing
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Base Check Route
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', message: 'AI VC Platform Backend is running smoothly' });
});

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/startup', require('./routes/startupRoutes'));
app.use('/api/evaluation', require('./routes/evaluationRoutes'));
app.use('/api/opportunity', require('./routes/opportunityRoutes'));

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
