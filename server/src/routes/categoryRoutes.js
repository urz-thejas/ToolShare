const express = require('express');
const router = express.Router();
const Category = require('../models/Category');

/**
 * @route   GET /api/categories
 * @desc    Get all categories
 * @access  Public
 */
router.get('/', async (req, res, next) => {
  try {
    let categories = await Category.find().sort({ name: 1 });
    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
