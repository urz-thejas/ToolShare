const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, async (req, res, next) => {
  try {
    const { reportedId, toolId, bookingId, type, reason } = req.body;

    if (!reason) {
      return res.status(400).json({ message: 'Reason for report is required' });
    }

    const report = await Report.create({
      reporterId: req.user._id,
      reportedId,
      toolId,
      bookingId,
      type: type || 'other',
      reason,
      status: 'open',
    });

    res.status(201).json({ report });
  } catch (error) {
    next(error);
  }
});

router.get('/', protect, async (req, res, next) => {
  try {
    const reports = await Report.find({ reporterId: req.user._id })
      .populate('toolId', 'name')
      .sort({ createdAt: -1 });

    res.json({ reports });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
