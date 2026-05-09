const User = require('../models/User');
const Club = require('../models/Club');
const Event = require('../models/Event');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  SuperAdmin
const getUsers = async (req, res, next) => {
  try {
    const { search, role, page = 1, limit = 20 } = req.query;
    const query = {};
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    if (role && role !== 'All') query.role = role;

    const skip = (page - 1) * limit;
    const total = await User.countDocuments(query);
    const users = await User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit));

    res.json({ success: true, users, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role / status
// @route   PUT /api/admin/users/:id
// @access  SuperAdmin
const updateUser = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role, isActive }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User updated', user });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  SuperAdmin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'superAdmin') {
      return res.status(403).json({ success: false, message: 'Cannot delete a super admin' });
    }
    await user.deleteOne();
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all clubs (including pending)
// @route   GET /api/admin/clubs
// @access  SuperAdmin
const getAllClubs = async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = status && status !== 'All' ? { approvalStatus: status } : {};
    const clubs = await Club.find(query).populate('createdBy', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, clubs });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject club
// @route   PUT /api/admin/clubs/:id/approval
// @access  SuperAdmin
const approveClub = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }

    const club = await Club.findByIdAndUpdate(
      req.params.id,
      { approvalStatus: status, rejectionReason: rejectionReason || '' },
      { new: true }
    );

    if (!club) return res.status(404).json({ success: false, message: 'Club not found' });
    res.json({ success: true, message: `Club ${status}`, club });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete club (admin)
// @route   DELETE /api/admin/clubs/:id
// @access  SuperAdmin
const deleteClub = async (req, res, next) => {
  try {
    await Club.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Club deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Dashboard analytics
// @route   GET /api/admin/analytics
// @access  SuperAdmin
const getAnalytics = async (req, res, next) => {
  try {
    const [
      totalUsers, totalClubs, totalEvents,
      studentCount, clubAdminCount,
      pendingClubs, approvedClubs,
      upcomingEvents, completedEvents,
      recentUsers, recentClubs,
    ] = await Promise.all([
      User.countDocuments(),
      Club.countDocuments(),
      Event.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'clubAdmin' }),
      Club.countDocuments({ approvalStatus: 'pending' }),
      Club.countDocuments({ approvalStatus: 'approved' }),
      Event.countDocuments({ status: 'upcoming' }),
      Event.countDocuments({ status: 'completed' }),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email role createdAt'),
      Club.find().sort({ createdAt: -1 }).limit(5).populate('createdBy', 'name'),
    ]);

    // Monthly registrations for the past 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    const monthlyUsers = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      { $group: { _id: { $month: '$createdAt' }, count: { $sum: 1 } } },
      { $sort: { '_id': 1 } },
    ]);

    res.json({
      success: true,
      analytics: {
        totals: { totalUsers, totalClubs, totalEvents },
        users: { studentCount, clubAdminCount },
        clubs: { pendingClubs, approvedClubs },
        events: { upcomingEvents, completedEvents },
        recentUsers, recentClubs, monthlyUsers,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, updateUser, deleteUser, getAllClubs, approveClub, deleteClub, getAnalytics };
