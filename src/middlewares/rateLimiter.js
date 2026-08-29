const rateLimit = require('express-rate-limit');

// General API Rate Limiter (e.g., 300 requests per 15 minutes)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP. Please try again in a few minutes.',
  },
});

// Group Submission Rate Limiter (Max 3 links per hour per IP)
const submissionLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60 * 60 * 1000, // 1 hour
  max: parseInt(process.env.RATE_LIMIT_MAX_SUBMISSIONS) || 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Spam prevention: You can only submit up to 3 groups per hour. Please wait before submitting more.',
  },
});

// Report Limiter (e.g., max 10 reports per hour per IP)
const reportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Report limit reached for this hour. Thank you for keeping the community safe.',
  },
});

module.exports = {
  apiLimiter,
  submissionLimiter,
  reportLimiter,
};
