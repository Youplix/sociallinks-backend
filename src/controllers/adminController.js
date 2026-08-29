const Group = require('../models/Group');
const Report = require('../models/Report');
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'socialnet_super_secret_jwt_key_2026_change_in_production',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// @desc    Admin login
// @route   POST /api/v1/admin/login
// @access  Public
const loginAdmin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Access forbidden: User is not an admin.' });
    }

    res.status(200).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get flagged or reported groups
// @route   GET /api/v1/admin/flagged
// @access  Private/Admin
const getFlaggedGroups = async (req, res, next) => {
  try {
    const groups = await Group.find({
      $or: [{ status: 'flagged' }, { reportedCount: { $gt: 0 } }],
    })
      .populate('category', 'name slug')
      .sort({ reportedCount: -1, updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: groups.length,
      data: groups,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reports for a specific group
// @route   GET /api/v1/admin/groups/:id/reports
// @access  Private/Admin
const getGroupReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ group: req.params.id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle featured status (Paid feature)
// @route   PATCH /api/v1/admin/groups/:id/feature
// @access  Private/Admin
const toggleFeatured = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found.' });
    }

    group.isFeatured = !group.isFeatured;
    await group.save();

    res.status(200).json({
      success: true,
      message: `Group is now ${group.isFeatured ? 'FEATURED (Pinned)' : 'UNFEATURED'}`,
      data: group,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update group status (active, flagged, expired)
// @route   PATCH /api/v1/admin/groups/:id/status
// @access  Private/Admin
const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'pending', 'flagged', 'expired'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }

    const group = await Group.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found.' });
    }

    res.status(200).json({
      success: true,
      message: `Group status updated to ${status}`,
      data: group,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete group (Offensive or dead link removal)
// @route   DELETE /api/v1/admin/groups/:id
// @access  Private/Admin
const deleteGroup = async (req, res, next) => {
  try {
    const group = await Group.findByIdAndDelete(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found.' });
    }

    // Clean up related reports
    await Report.deleteMany({ group: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Group and its reports permanently removed.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all pending groups awaiting approval
// @route   GET /api/v1/admin/pending
// @access  Private/Admin
const getPendingGroups = async (req, res, next) => {
  try {
    const groups = await Group.find({ status: 'pending' })
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: groups.length,
      data: groups,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve a pending group (makes it active & public)
// @route   PATCH /api/v1/admin/groups/:id/approve
// @access  Private/Admin
const approveGroup = async (req, res, next) => {
  try {
    const group = await Group.findByIdAndUpdate(
      req.params.id,
      { status: 'active' },
      { new: true }
    ).populate('category', 'name slug');

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found.' });
    }

    res.status(200).json({
      success: true,
      message: `Group "${group.title}" has been APPROVED and is now live!`,
      data: group,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject / Remove a group
// @route   DELETE /api/v1/admin/groups/:id/reject
// @access  Private/Admin
const rejectGroup = async (req, res, next) => {
  try {
    const group = await Group.findByIdAndDelete(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found.' });
    }

    await Report.deleteMany({ group: req.params.id });

    res.status(200).json({
      success: true,
      message: `Group "${group.title}" has been REJECTED and removed.`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  loginAdmin,
  getFlaggedGroups,
  getPendingGroups,
  approveGroup,
  rejectGroup,
  getGroupReports,
  toggleFeatured,
  updateStatus,
  deleteGroup,
};
