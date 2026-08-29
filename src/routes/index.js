const express = require('express');
const router = express.Router();

const categoryRoutes = require('./categoryRoutes');
const groupRoutes = require('./groupRoutes');
const adminRoutes = require('./adminRoutes');

// API Health Check
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'SocialNet Groups & Channels Hub API',
    version: '1.0.0',
  });
});

router.use('/categories', categoryRoutes);
router.use('/groups', groupRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
