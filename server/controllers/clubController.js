const { validationResult } = require('express-validator');
const Club = require('../models/Club');
const User = require('../models/User');

// @desc    Get all approved clubs
// @route   GET /api/clubs
// @access  Public
const getClubs = async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 12 } = req.query;
    const query = { approvalStatus: 'approved', isActive: true };

    if (search) query.clubName = { $regex: search, $options: 'i' };
    if (category && category !== 'All') query.category = category;

    const skip = (page - 1) * limit;
    const total = await Club.countDocuments(query);
    const clubs = await Club.find(query)
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      clubs,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single club
// @route   GET /api/clubs/:id
// @access  Public
const getClub = async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id)
      .populate('createdBy', 'name email avatar')
      .populate('members', 'name email avatar');

    if (!club) return res.status(404).json({ success: false, message: 'Club not found' });

    res.json({ success: true, club });
  } catch (error) {
    next(error);
  }
};

// @desc    Create club
// @route   POST /api/clubs
// @access  Private
const createClub = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { clubName, description, category, logo, coverImage, socialLinks } = req.body;

    const existingClub = await Club.findOne({ clubName: { $regex: `^${clubName}$`, $options: 'i' } });
    if (existingClub) {
      return res.status(400).json({ success: false, message: 'A club with this name already exists' });
    }

    const club = await Club.create({
      clubName, description, category, logo, coverImage, socialLinks,
      createdBy: req.user._id,
      members: [req.user._id],
    });

    // Add club to user's joinedClubs
    await User.findByIdAndUpdate(req.user._id, { $addToSet: { joinedClubs: club._id } });

    res.status(201).json({ success: true, message: 'Club submitted for approval', club });
  } catch (error) {
    next(error);
  }
};

// @desc    Update club
// @route   PUT /api/clubs/:id
// @access  Private (Club Admin or Super Admin)
const updateClub = async (req, res, next) => {
  try {
    let club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ success: false, message: 'Club not found' });

    // Check ownership unless superAdmin
    if (req.user.role !== 'superAdmin' && club.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this club' });
    }

    const { clubName, description, category, logo, coverImage, socialLinks } = req.body;
    club = await Club.findByIdAndUpdate(
      req.params.id,
      { clubName, description, category, logo, coverImage, socialLinks },
      { new: true, runValidators: true }
    );

    res.json({ success: true, message: 'Club updated', club });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete club
// @route   DELETE /api/clubs/:id
// @access  Private (Club Admin or Super Admin)
const deleteClub = async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ success: false, message: 'Club not found' });

    if (req.user.role !== 'superAdmin' && club.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await club.deleteOne();
    res.json({ success: true, message: 'Club deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Join / Leave club
// @route   POST /api/clubs/join/:id
// @access  Private
const toggleJoinClub = async (req, res, next) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) return res.status(404).json({ success: false, message: 'Club not found' });
    if (club.approvalStatus !== 'approved') {
      return res.status(400).json({ success: false, message: 'Club is not approved yet' });
    }

    const isMember = club.members.includes(req.user._id);

    if (isMember) {
      await Club.findByIdAndUpdate(req.params.id, { $pull: { members: req.user._id } });
      await User.findByIdAndUpdate(req.user._id, { $pull: { joinedClubs: req.params.id } });
      return res.json({ success: true, message: 'Left club successfully', joined: false });
    } else {
      await Club.findByIdAndUpdate(req.params.id, { $addToSet: { members: req.user._id } });
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { joinedClubs: req.params.id } });
      return res.json({ success: true, message: 'Joined club successfully', joined: true });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get my clubs
// @route   GET /api/clubs/my-clubs
// @access  Private
const getMyClubs = async (req, res, next) => {
  try {
    const clubs = await Club.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, clubs });
  } catch (error) {
    next(error);
  }
};

module.exports = { getClubs, getClub, createClub, updateClub, deleteClub, toggleJoinClub, getMyClubs };
