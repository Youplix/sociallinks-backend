const express = require('express');
const router = express.Router();
const { getCategories, createCategory } = require('../controllers/categoryController');
const { protect } = require('../middlewares/auth');
const { adminOnly } = require('../middlewares/adminGuard');

// Public
router.get('/', getCategories);

// Admin only
router.post('/', protect, adminOnly, createCategory);

module.exports = router;
