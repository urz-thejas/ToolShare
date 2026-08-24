const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Tool = require('../models/Tool');
const Booking = require('../models/Booking');
const Report = require('../models/Report');
const Payment = require('../models/Payment');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

// All routes require protect + requireAdmin
router.use(protect, requireAdmin);

/**
 * @route   GET /api/admin/stats
 * @desc    Platform-wide statistical overview
 */
router.get('/stats', async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalListings = await Tool.countDocuments({ status: { $ne: 'deleted' } });
    const totalBookings = await Booking.countDocuments();
    const openReports = await Report.countDocuments({ status: 'open' });

    const payments = await Payment.find({ status: 'completed' });
    const platformRevenue = payments.reduce((sum, p) => sum + (p.serviceFee || 0), 0);

    // 30 day registration trend
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentUsers = await User.find({ createdAt: { $gte: thirtyDaysAgo } });

    const trendMap = {};
    recentUsers.forEach(u => {
      const dayStr = u.createdAt.toISOString().split('T')[0];
      trendMap[dayStr] = (trendMap[dayStr] || 0) + 1;
    });

    const registrationTrend = Object.keys(trendMap).map(date => ({
      date,
      count: trendMap[date],
    }));

    res.json({
      totalUsers,
      totalListings,
      totalBookings,
      platformRevenue,
      openReports,
      registrationTrend,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/admin/users
 * @desc    List and search users
 */
router.get('/users', async (req, res, next) => {
  try {
    const { q, role, page = 1, limit = 50 } = req.query;
    const query = {};

    if (role) query.role = role;
    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { phone: { $regex: q, $options: 'i' } },
      ];
    }

    const users = await User.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ users });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/admin/users/:id/status
 * @desc    Ban or activate a user account
 */
router.patch('/users/:id/status', async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'banned'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/admin/listings
 * @desc    List and search all tool listings
 */
router.get('/listings', async (req, res, next) => {
  try {
    const { q, status } = req.query;
    const query = {};
    if (status) query.status = status;
    if (q) {
      query.name = { $regex: q, $options: 'i' };
    }

    const tools = await Tool.find(query)
      .populate('ownerId', 'name email')
      .populate('categoryId', 'name')
      .sort({ createdAt: -1 });

    res.json({ tools });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/admin/listings/:id
 * @desc    Update listing status (e.g. moderate/delete)
 */
router.patch('/listings/:id', async (req, res, next) => {
  try {
    const { status } = req.body;
    const tool = await Tool.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ tool });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/admin/reports
 * @desc    List incident reports
 */
router.get('/reports', async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;

    const reports = await Report.find(query)
      .populate('reporterId', 'name email')
      .populate('toolId', 'name')
      .sort({ createdAt: -1 });

    res.json({ reports });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/admin/reports/:id
 * @desc    Resolve or dismiss incident report
 */
router.patch('/reports/:id', async (req, res, next) => {
  try {
    const { status, resolutionNotes } = req.body;
    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status, resolutionNotes: resolutionNotes || '' },
      { new: true }
    );
    res.json({ report });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/admin/analytics
 * @desc    Detailed platform metrics for charts
 */
router.get('/analytics', async (req, res, next) => {
  try {
    // Generate rentals monthly trend
    const rentals = await Booking.find({ status: 'completed' });
    const monthMap = {};
    rentals.forEach(b => {
      const monthStr = b.createdAt.toISOString().slice(0, 7);
      monthMap[monthStr] = (monthMap[monthStr] || 0) + 1;
    });

    const rentalsTrend = Object.keys(monthMap).map(month => ({
      month,
      count: monthMap[month],
    }));

    // Category stats
    const tools = await Tool.find().populate('categoryId', 'name');
    const catMap = {};
    tools.forEach(t => {
      const cName = t.categoryId?.name || 'Uncategorized';
      catMap[cName] = (catMap[cName] || 0) + 1;
    });

    const categoryStats = Object.keys(catMap).map(category => ({
      category,
      totalRentals: catMap[category],
    }));

    res.json({ rentalsTrend, categoryStats });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
