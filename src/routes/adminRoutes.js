const express = require('express');
const router = express.Router();
const {
  loginAdmin,
  getFlaggedGroups,
  getPendingGroups,
  approveGroup,
  rejectGroup,
  getGroupReports,
  toggleFeatured,
  updateStatus,
  deleteGroup,
} = require('../controllers/adminController');
const { protect } = require('../middlewares/auth');
const { adminOnly } = require('../middlewares/adminGuard');

// Public admin login
router.post('/login', loginAdmin);

// Protected admin actions
router.use(protect, adminOnly);

router.get('/pending', getPendingGroups);
router.patch('/groups/:id/approve', approveGroup);
router.delete('/groups/:id/reject', rejectGroup);

router.get('/flagged', getFlaggedGroups);
router.get('/groups/:id/reports', getGroupReports);
router.patch('/groups/:id/feature', toggleFeatured);
router.patch('/groups/:id/status', updateStatus);
router.delete('/groups/:id', deleteGroup);

module.exports = router;
