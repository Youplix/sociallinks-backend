const express = require('express');
const router = express.Router();
const {
  getGroups,
  getGroupById,
  submitGroup,
  joinGroup,
  reportGroup,
} = require('../controllers/groupController');
const { submissionLimiter, reportLimiter } = require('../middlewares/rateLimiter');

// Public browsing & discovery
router.get('/', getGroups);
router.get('/:id', getGroupById);

// Public submission with anti-spam rate limiter
router.post('/', submissionLimiter, submitGroup);

// Join click tracking & direct redirect
router.post('/:id/join', joinGroup);

// Report broken or offensive group
router.post('/:id/report', reportLimiter, reportGroup);

module.exports = router;
