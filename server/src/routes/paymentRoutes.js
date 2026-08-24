const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const { protect, requireOwnerMode } = require('../middleware/authMiddleware');

router.get('/owner/earnings', protect, requireOwnerMode, async (req, res, next) => {
  try {
    const { period = '30d' } = req.query;

    let startDate = new Date(0);
    const now = new Date();
    if (period === '7d') startDate = new Date(now.setDate(now.getDate() - 7));
    if (period === '30d') startDate = new Date(now.setDate(now.getDate() - 30));
    if (period === '90d') startDate = new Date(now.setDate(now.getDate() - 90));

    const allPayments = await Payment.find({ ownerId: req.user._id, status: 'completed' })
      .populate({
        path: 'bookingId',
        populate: [
          { path: 'toolId', select: 'name' },
          { path: 'renterId', select: 'name email' },
        ],
      })
      .sort({ createdAt: -1 });

    const totalEarnings = allPayments.reduce((sum, p) => sum + p.netAmount, 0);
    const periodPayments = allPayments.filter(p => new Date(p.createdAt) >= startDate);
    const periodEarnings = periodPayments.reduce((sum, p) => sum + p.netAmount, 0);

    res.json({
      totalEarnings,
      periodEarnings,
      completedCount: allPayments.length,
      pendingPayout: 0,
      transactions: periodPayments,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/history', protect, async (req, res, next) => {
  try {
    const payments = await Payment.find({
      $or: [{ renterId: req.user._id }, { ownerId: req.user._id }],
    })
      .populate('bookingId')
      .sort({ createdAt: -1 });

    res.json({ payments });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
