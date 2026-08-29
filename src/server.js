require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const connectDB = require('./config/db');
const routes = require('./routes');
const errorHandler = require('./middlewares/errorHandler');
const { apiLimiter } = require('./middlewares/rateLimiter');

// Initialize database connection
connectDB();

const app = express();

// Security HTTP headers
app.use(helmet());

// CORS configuration (allow requests from Flutter app, mobile devices, local web, etc.)
app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parser
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Apply general rate limiting to API
app.use('/api', apiLimiter);

// Mount API v1 routes
app.use('/api/v1', routes);

// Welcome / Root Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    app: 'SocialNet - Groups & Channels Hub API',
    status: 'online',
    documentation: '/api/v1/health',
    version: '1.0.0',
  });
});

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found on this server.`,
  });
});

// Centralized error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`====================================================`);
  console.log(`🚀 SocialNet Backend API running on port ${PORT}`);
  console.log(`📡 Base URL: http://0.0.0.0:${PORT}/api/v1`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`====================================================`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error(`Unhandled Rejection Error: ${err.message}`);
});

module.exports = app;
