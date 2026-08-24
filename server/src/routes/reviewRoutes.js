const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Tool = require('../models/Tool');
const Notification = require('../models/Notification');
const { protect, requireOwnerMode } = require('../middleware/authMiddleware');

/**
 * CRITICAL ROUTE ORDERING: Specific owner route before parameterized tool route!
 * @route   GET /api/reviews/owner/me
 * @desc    Get all reviews for tools owned by the current user
 * @access  Private + Owner Mode
 */
router.get('/owner/me', protect, requireOwnerMode, async (req, res, next) => {
  try {
    const reviews = await Review.find({ ownerId: req.user._id })
      .populate('reviewerId', 'name avatarUrl')
      .populate('toolId', 'name images')
      .sort({ createdAt: -1 });

    res.json({ reviews });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/reviews/booking/:bookingId
 * @desc    Get review for a specific booking
 * @access  Private
 */
router.get('/booking/:bookingId', protect, async (req, res, next) => {
  try {
    const review = await Review.findOne({ bookingId: req.params.bookingId })
      .populate('reviewerId', 'name avatarUrl');
    res.json({ review });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/reviews/tool/:toolId
 * @desc    Get reviews for a specific tool
 * @access  Public
 */
router.get('/tool/:toolId', async (req, res, next) => {
  try {
    const reviews = await Review.find({ toolId: req.params.toolId })
      .populate('reviewerId', 'name avatarUrl')
      .sort({ createdAt: -1 });

    res.json({ reviews });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/reviews
 * @desc    Create a review for a completed booking
 * @access  Private
 */
router.post('/', protect, async (req, res, next) => {
  try {
    const { bookingId, toolId, rating, comment } = req.body;

    if (!bookingId || !toolId || !rating || !comment) {
      return res.status(400).json({ message: 'Please provide bookingId, toolId, rating, and comment' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (booking.renterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the renter can review this booking' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ message: 'You can only review completed bookings' });
    }

    const existing = await Review.findOne({ bookingId });
    if (existing) {
      return res.status(400).json({ message: 'You have already reviewed this booking' });
    }

    const review = await Review.create({
      bookingId,
      toolId,
      reviewerId: req.user._id,
      ownerId: booking.ownerId,
      rating: Number(rating),
      comment,
    });

    booking.hasReview = true;
    await booking.save();

    // Recalculate average rating for tool
    const allReviews = await Review.find({ toolId });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await Tool.findByIdAndUpdate(toolId, {
      avgRating,
      totalReviews: allReviews.length,
    });

    // Notify owner
    await Notification.create({
      userId: booking.ownerId,
      type: 'new_review',
      message: `${req.user.name} left a ${rating}-star review on your tool`,
      link: '/owner/reviews',
    });

    const populated = await Review.findById(review._id).populate('reviewerId', 'name avatarUrl');
    res.status(201).json({ review: populated });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/reviews/:id/reply
 * @desc    Owner replies to a review
 * @access  Private + Owner Mode
 */
router.patch('/:id/reply', protect, requireOwnerMode, async (req, res, next) => {
  try {
    const { reply } = req.body;
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    if (review.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to reply to this review' });
    }

    review.ownerReply = reply || '';
    await review.save();

    // Notify reviewer
    await Notification.create({
      userId: review.reviewerId,
      type: 'owner_reply',
      message: `Tool owner replied to your review`,
      link: `/tools/${review.toolId}`,
    });

    res.json({ review });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/reviews/:id
 * @desc    Reviewer edits their own review (rating + comment only)
 * @access  Private
 */
router.patch('/:id', protect, async (req, res, next) => {
  try {
    const { rating, comment } = req.body;

    if (!rating && !comment) {
      return res.status(400).json({ message: 'Provide at least rating or comment to update' });
    }

    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    if (review.reviewerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only edit your own reviews' });
    }

    if (rating !== undefined) {
      const numRating = Number(rating);
      if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
        return res.status(400).json({ message: 'Rating must be an integer between 1 and 5' });
      }
      review.rating = numRating;
    }

    if (comment !== undefined) {
      const trimmed = comment.trim();
      if (!trimmed) return res.status(400).json({ message: 'Comment cannot be empty' });
      review.comment = trimmed;
    }

    await review.save();

    // Recalculate tool average rating
    const allReviews = await Review.find({ toolId: review.toolId });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await Tool.findByIdAndUpdate(review.toolId, { avgRating, totalReviews: allReviews.length });

    const populated = await Review.findById(review._id).populate('reviewerId', 'name avatarUrl');
    res.json({ review: populated });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/reviews/:id
 * @desc    Reviewer deletes their own review; resets booking.hasReview so they can re-review
 * @access  Private
 */
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    if (review.reviewerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own reviews' });
    }

    const toolId = review.toolId;
    const bookingId = review.bookingId;

    await review.deleteOne();

    // Reset booking.hasReview so renter can write a new review
    await Booking.findByIdAndUpdate(bookingId, { hasReview: false });

    // Recalculate tool average rating
    const remaining = await Review.find({ toolId });
    if (remaining.length > 0) {
      const avgRating = remaining.reduce((sum, r) => sum + r.rating, 0) / remaining.length;
      await Tool.findByIdAndUpdate(toolId, { avgRating, totalReviews: remaining.length });
    } else {
      await Tool.findByIdAndUpdate(toolId, { avgRating: 0, totalReviews: 0 });
    }

    res.json({ message: 'Review deleted' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
