const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, async (req, res, next) => {
  try {
    const wishlist = await Wishlist.find({ userId: req.user._id })
      .populate({
        path: 'toolId',
        populate: { path: 'category', select: 'name icon slug' },
      })
      .sort({ createdAt: -1 });

    res.json({ wishlist });
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, async (req, res, next) => {
  try {
    const { toolId } = req.body;
    if (!toolId) return res.status(400).json({ message: 'Tool ID required' });

    let item = await Wishlist.findOne({ userId: req.user._id, toolId });
    if (!item) {
      item = await Wishlist.create({ userId: req.user._id, toolId });
    }

    res.status(201).json({ item });
  } catch (error) {
    next(error);
  }
});

router.delete('/:toolId', protect, async (req, res, next) => {
  try {
    await Wishlist.findOneAndDelete({ userId: req.user._id, toolId: req.params.toolId });
    res.json({ message: 'Removed from wishlist' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
