const express = require('express');
const router = express.Router();
const Tool = require('../models/Tool');
const Category = require('../models/Category');
const { protect, requireOwnerMode } = require('../middleware/authMiddleware');

/**
 * @route   GET /api/tools
 * @desc    Browse & search tools with filters, pagination, sort
 * @access  Public
 */
router.get('/', async (req, res, next) => {
  try {
    const { q, category, minPrice, maxPrice, status = 'active', sort = 'newest', page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) query.status = status;

    if (q) {
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { 'location.city': { $regex: q, $options: 'i' } },
      ];
    }

    if (category) {
      const catDoc = await Category.findOne({ slug: category });
      if (catDoc) query.categoryId = catDoc._id;
    }

    if (minPrice || maxPrice) {
      query.pricePerDay = {};
      if (minPrice) query.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) query.pricePerDay.$lte = Number(maxPrice);
    }

    let sortOptions = { createdAt: -1 };
    if (sort === 'price_asc') sortOptions = { pricePerDay: 1 };
    if (sort === 'price_desc') sortOptions = { pricePerDay: -1 };
    if (sort === 'rating') sortOptions = { avgRating: -1, createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Tool.countDocuments(query);
    const tools = await Tool.find(query)
      .populate('ownerId', 'name avatarUrl createdAt')
      .populate('categoryId', 'name icon slug')
      .sort(sortOptions)
      .skip(skip)
      .limit(Number(limit));

    res.json({ tools, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
});

/**
 * CRITICAL ROUTE ORDERING: Specific routes before parameterized routes!
 * @route   GET /api/tools/owner/me
 * @desc    Get owner's own tool listings
 * @access  Private + Owner Mode
 */
router.get('/owner/me', protect, requireOwnerMode, async (req, res, next) => {
  try {
    const { limit = 50 } = req.query;
    const tools = await Tool.find({ ownerId: req.user._id, status: { $ne: 'deleted' } })
      .populate('categoryId', 'name icon slug')
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.json({ tools });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/tools/:id
 * @desc    Get single tool detail by ID (increments viewCount)
 * @access  Public
 */
router.get('/:id', async (req, res, next) => {
  try {
    const tool = await Tool.findById(req.params.id)
      .populate('ownerId', 'name avatarUrl email createdAt')
      .populate('categoryId', 'name icon slug');

    if (!tool || tool.status === 'deleted') {
      return res.status(404).json({ message: 'Tool not found' });
    }

    // Increment view count asynchronously
    tool.viewCount = (tool.viewCount || 0) + 1;
    await tool.save();

    res.json({ tool });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/tools
 * @desc    Create a new tool listing
 * @access  Private + Owner Mode
 */
router.post('/', protect, requireOwnerMode, async (req, res, next) => {
  try {
    const { name, categoryId, description, images, pricePerDay, depositAmount, minRentalDays, maxRentalDays, location, pickupInstructions } = req.body;

    if (!name || !categoryId || !description || !pricePerDay || !location?.city) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const tool = await Tool.create({
      ownerId: req.user._id,
      categoryId,
      name,
      description,
      images: images || [],
      pricePerDay: Number(pricePerDay),
      depositAmount: Number(depositAmount) || 0,
      minRentalDays: Number(minRentalDays) || 1,
      maxRentalDays: maxRentalDays ? Number(maxRentalDays) : undefined,
      location,
      pickupInstructions: pickupInstructions || '',
      status: 'active',
    });

    const populated = await Tool.findById(tool._id).populate('categoryId', 'name icon slug');
    res.status(201).json({ tool: populated });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/tools/:id
 * @desc    Update a tool listing (verifies ownership server-side)
 * @access  Private + Owner Mode
 */
router.patch('/:id', protect, requireOwnerMode, async (req, res, next) => {
  try {
    const tool = await Tool.findById(req.params.id);
    if (!tool) return res.status(404).json({ message: 'Tool not found' });

    // Server-side ownership check
    if (tool.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this listing' });
    }

    const fields = ['name', 'categoryId', 'description', 'images', 'pricePerDay', 'depositAmount', 'minRentalDays', 'maxRentalDays', 'location', 'pickupInstructions', 'status'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) tool[field] = req.body[field];
    });

    await tool.save();
    const updated = await Tool.findById(tool._id).populate('categoryId', 'name icon slug');
    res.json({ tool: updated });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/tools/:id/status
 * @desc    Pause or activate a listing (verifies ownership server-side)
 * @access  Private + Owner Mode
 */
router.patch('/:id/status', protect, requireOwnerMode, async (req, res, next) => {
  try {
    const tool = await Tool.findById(req.params.id);
    if (!tool) return res.status(404).json({ message: 'Tool not found' });

    if (tool.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to modify this listing' });
    }

    const { status } = req.body;
    if (!['active', 'paused', 'deleted'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    tool.status = status;
    await tool.save();
    res.json({ tool });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/tools/:id
 * @desc    Soft delete a listing (verifies ownership server-side)
 * @access  Private + Owner Mode
 */
router.delete('/:id', protect, requireOwnerMode, async (req, res, next) => {
  try {
    const tool = await Tool.findById(req.params.id);
    if (!tool) return res.status(404).json({ message: 'Tool not found' });

    if (tool.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }

    tool.status = 'deleted';
    await tool.save();
    res.json({ message: 'Tool deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
