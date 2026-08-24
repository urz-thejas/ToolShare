const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Tool = require('../models/Tool');
const Booking = require('../models/Booking');
const { protect } = require('../middleware/authMiddleware');

/**
 * @route   GET /api/users/:id
 * @desc    Get user profile by ID
 * @access  Private
 */
router.get('/:id', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-firebaseUid');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/users/:id
 * @desc    Update user profile
 * @access  Private
 */
router.patch('/:id', protect, async (req, res, next) => {
  try {
    if (req.params.id !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this profile' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const fields = ['name', 'phone', 'avatarUrl', 'bio', 'address'];
    fields.forEach(f => {
      if (req.body[f] !== undefined) user[f] = req.body[f];
    });

    await user.save();
    res.json({ user });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/users/:id/owner-mode
 * @desc    Toggle Owner Mode flag for user
 * @access  Private
 */
router.patch('/:id/owner-mode', protect, async (req, res, next) => {
  try {
    if (req.params.id !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { isOwnerModeEnabled } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isOwnerModeEnabled = Boolean(isOwnerModeEnabled);
    await user.save();

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user account
 * @access  Private
 */
router.delete('/:id', protect, async (req, res, next) => {
  try {
    if (req.params.id !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await User.findByIdAndDelete(req.params.id);
    // Clean up user's listings
    await Tool.updateMany({ ownerId: req.params.id }, { status: 'deleted' });

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
