const Group = require('../models/Group');
const Category = require('../models/Category');
const Report = require('../models/Report');
const { isValidPlatformLink, normalizeUrl, detectPlatform } = require('../utils/linkValidator');
const Joi = require('joi');

// Joi schema for validating group submissions
const groupSubmissionSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().max(500).allow('', null).default(''),
  platform: Joi.string().valid('whatsapp', 'telegram', 'instagram', 'facebook', 'snapchat').optional(),
  category: Joi.string().required(),
  inviteUrl: Joi.string().trim().required(),
  country: Joi.string().trim().max(50).default('Global'),
  language: Joi.string().trim().max(50).default('English'),
  rules: Joi.string().trim().max(300).allow('', null).default('Respect all members.'),
  tags: Joi.array().items(Joi.string().trim()).default([]),
  addedBy: Joi.string().trim().max(50).default('Anonymous'),
});

// @desc    Get paginated and filtered list of groups
// @route   GET /api/v1/groups
// @access  Public
const getGroups = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 50);
    const skip = (page - 1) * limit;

    const query = { status: 'active' };

    // Platform filter
    if (req.query.platform && req.query.platform !== 'all') {
      query.platform = req.query.platform.toLowerCase();
    }

    // Category filter (support category ObjectId or slug)
    if (req.query.category && req.query.category !== 'all') {
      if (req.query.category.match(/^[0-9a-fA-F]{24}$/)) {
        query.category = req.query.category;
      } else {
        const foundCat = await Category.findOne({ slug: req.query.category.toLowerCase() });
        if (foundCat) {
          query.category = foundCat._id;
        }
      }
    }

    // Country filter
    if (req.query.country && req.query.country !== 'all') {
      query.country = req.query.country.toUpperCase();
    }

    // Featured only filter
    if (req.query.featured === 'true') {
      query.isFeatured = true;
    }

    // Search query (search in title and description)
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { tags: searchRegex },
      ];
    }

    const totalCount = await Group.countDocuments(query);
    const groups = await Group.find(query)
      .populate('category', 'name slug icon')
      .sort({ isFeatured: -1, clicksCount: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      total: totalCount,
      page,
      pages: Math.ceil(totalCount / limit) || 1,
      limit,
      data: groups,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single group by ID
// @route   GET /api/v1/groups/:id
// @access  Public
const getGroupById = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id).populate('category', 'name slug icon');
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found.' });
    }
    res.status(200).json({ success: true, data: group });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit new group
// @route   POST /api/v1/groups
// @access  Public (Rate limited)
const submitGroup = async (req, res, next) => {
  try {
    // Validate request body
    const { error, value } = groupSubmissionSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message,
      });
    }

    let { title, description, platform, category, inviteUrl, country, language, rules, tags, addedBy } = value;

    // Normalize URL (strip whitespace, ensure protocol)
    const normalizedUrl = normalizeUrl(inviteUrl);

    // Auto detect platform if not supplied or mismatch
    const detected = detectPlatform(normalizedUrl);
    if (detected) {
      platform = detected;
    } else if (!platform) {
      platform = 'whatsapp';
    }

    // Validate platform regex pattern
    if (!isValidPlatformLink(platform, normalizedUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid invite URL. Please provide a valid WhatsApp, Telegram, Instagram, Facebook, or Snapchat invite link.',
      });
    }

    // Verify category exists
    let categoryDoc;
    if (category.match(/^[0-9a-fA-F]{24}$/)) {
      categoryDoc = await Category.findById(category);
    } else {
      categoryDoc = await Category.findOne({ slug: category.toLowerCase() });
    }

    if (!categoryDoc) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category specified.',
      });
    }

    // Check for existing link (duplicate prevention)
    const existingGroup = await Group.findOne({ inviteUrl: normalizedUrl });
    if (existingGroup) {
      return res.status(400).json({
        success: false,
        message: 'This group invite link has already been registered on SocialNet.',
      });
    }

    // Client IP
    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '0.0.0.0';

    const newGroup = await Group.create({
      title,
      description: description || '',
      platform: platform.toLowerCase(),
      category: categoryDoc._id,
      inviteUrl: normalizedUrl,
      country: country ? country.toUpperCase() : 'GLOBAL',
      language: language || 'English',
      rules: rules || 'Respect all members.',
      tags: tags || [],
      addedBy: addedBy || 'Anonymous',
      addedByIp: clientIp,
      status: 'pending',
      clicksCount: 0,
      isFeatured: false,
      reportedCount: 0,
    });

    const populated = await Group.findById(newGroup._id).populate('category', 'name slug icon');

    res.status(201).json({
      success: true,
      message: 'Group submitted successfully! It will appear on SocialNet once approved by Admin.',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Join group (track click and return link)
// @route   POST /api/v1/groups/:id/join
// @access  Public
const joinGroup = async (req, res, next) => {
  try {
    const group = await Group.findByIdAndUpdate(
      req.params.id,
      { $inc: { clicksCount: 1 } },
      { new: true }
    );

    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Join registered',
      clicksCount: group.clicksCount,
      inviteUrl: group.inviteUrl,
      platform: group.platform,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Report group (broken or offensive link)
// @route   POST /api/v1/groups/:id/report
// @access  Public (Rate limited)
const reportGroup = async (req, res, next) => {
  try {
    const { reason, details } = req.body;
    const allowedReasons = ['broken_link', 'adult_nsfw', 'spam', 'hate_speech', 'scam', 'other'];

    if (!reason || !allowedReasons.includes(reason)) {
      return res.status(400).json({
        success: false,
        message: `Reason is required and must be one of: ${allowedReasons.join(', ')}`,
      });
    }

    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: 'Group not found.' });
    }

    const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '0.0.0.0';

    // Create Report entry
    await Report.create({
      group: group._id,
      reason,
      details: details || '',
      reporterIp: clientIp,
    });

    // Increment reported count
    group.reportedCount += 1;

    // Play Store Policy Compliance: Auto-flag if reported 3+ times
    if (group.reportedCount >= 3 && group.status !== 'flagged') {
      group.status = 'flagged';
    }

    await group.save();

    res.status(200).json({
      success: true,
      message: 'Thank you. Your report has been submitted for moderation review.',
      reportedCount: group.reportedCount,
      status: group.status,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getGroups,
  getGroupById,
  submitGroup,
  joinGroup,
  reportGroup,
};
