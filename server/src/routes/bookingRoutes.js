const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Tool = require('../models/Tool');
const Notification = require('../models/Notification');
const Payment = require('../models/Payment');
const { protect, requireOwnerMode } = require('../middleware/authMiddleware');

const SERVICE_FEE_PERCENT = 0.1; // 10% fee

/**
 * @route   GET /api/bookings
 * @desc    Get renter's own bookings
 * @access  Private
 */
router.get('/', protect, async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { renterId: req.user._id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('toolId', 'name images pricePerDay depositAmount location')
      .populate('ownerId', 'name avatarUrl phone')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
});

/**
 * CRITICAL ROUTE ORDERING: Specific routes before parameterized routes!
 * @route   GET /api/bookings/owner/requests
 * @desc    Get owner's incoming booking requests for their tools
 * @access  Private + Owner Mode
 */
router.get('/owner/requests', protect, requireOwnerMode, async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { ownerId: req.user._id };
    if (status) query.status = status;

    const bookings = await Booking.find(query)
      .populate('toolId', 'name images pricePerDay location')
      .populate('renterId', 'name avatarUrl email phone')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/bookings/:id
 * @desc    Get single booking details (server-side authorization check)
 * @access  Private
 */
router.get('/:id', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('toolId')
      .populate('renterId', 'name avatarUrl email phone')
      .populate('ownerId', 'name avatarUrl email phone');

    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    // Authorization check: user must be renter, owner, or admin
    const isRenter = booking.renterId._id.toString() === req.user._id.toString();
    const isOwner = booking.ownerId._id.toString() === req.user._id.toString();
    if (!isRenter && !isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this booking' });
    }

    res.json({ booking });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/bookings
 * @desc    Create a new booking request (SERVER CALCULATES FINANCIAL TOTALS)
 * @access  Private
 */
router.post('/', protect, async (req, res, next) => {
  try {
    const { toolId, startDate, endDate, pickupMethod = 'pickup', notes = '', deliveryAddress } = req.body;

    if (!toolId || !startDate || !endDate) {
      return res.status(400).json({ message: 'Please provide toolId, startDate, and endDate' });
    }

    const tool = await Tool.findById(toolId);
    if (!tool || tool.status !== 'active') {
      return res.status(404).json({ message: 'Tool unavailable or does not exist' });
    }

    // Cannot book own tool
    if (tool.ownerId.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot book your own tool' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    // --- Validate dates are not in the past ---
    // Compare date-only (strip time) using UTC to avoid timezone issues.
    // We treat today as the earliest valid start date.
    const todayUTC = new Date();
    todayUTC.setUTCHours(0, 0, 0, 0);
    const startUTC = new Date(start);
    startUTC.setUTCHours(0, 0, 0, 0);
    const endUTC = new Date(end);
    endUTC.setUTCHours(0, 0, 0, 0);

    if (isNaN(startUTC.getTime()) || isNaN(endUTC.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }
    if (startUTC < todayUTC) {
      return res.status(400).json({ message: 'Start date cannot be in the past' });
    }
    // Maximum booking window: 365 days from today
    const maxDateUTC = new Date(todayUTC);
    maxDateUTC.setUTCDate(maxDateUTC.getUTCDate() + 365);
    if (startUTC > maxDateUTC) {
      return res.status(400).json({ message: 'Booking date cannot be more than 365 days in advance' });
    }
    if (endUTC > maxDateUTC) {
      return res.status(400).json({ message: 'Booking end date cannot be more than 365 days in advance' });
    }
    if (endUTC < startUTC) {
      return res.status(400).json({ message: 'End date must be on or after start date' });
    }
    if (end <= start) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    // SERVER-SIDE FINANCIAL TOTALS CALCULATION
    const diffTime = Math.abs(end - start);
    const days = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    if (tool.minRentalDays && days < tool.minRentalDays) {
      return res.status(400).json({ message: `Minimum rental period is ${tool.minRentalDays} day(s)` });
    }
    if (tool.maxRentalDays && days > tool.maxRentalDays) {
      return res.status(400).json({ message: `Maximum rental period is ${tool.maxRentalDays} day(s)` });
    }

    const rentalCost = days * tool.pricePerDay;
    const serviceFee = Math.round(rentalCost * SERVICE_FEE_PERCENT);
    const depositAmount = tool.depositAmount || 0;
    const totalAmount = rentalCost + serviceFee;

    // Validate delivery address when method is 'delivery'
    let resolvedDeliveryAddress = {};
    if (pickupMethod === 'delivery') {
      if (!deliveryAddress || !deliveryAddress.addressLine?.trim() || !deliveryAddress.city?.trim() || !deliveryAddress.postalCode?.trim()) {
        return res.status(400).json({ message: 'Delivery address (address line, city, postal code) is required for delivery bookings' });
      }
      resolvedDeliveryAddress = {
        addressLine: deliveryAddress.addressLine.trim(),
        city: deliveryAddress.city.trim(),
        state: (deliveryAddress.state || '').trim(),
        postalCode: deliveryAddress.postalCode.trim(),
        instructions: (deliveryAddress.instructions || '').trim(),
      };
    }

    const booking = await Booking.create({
      toolId,
      renterId: req.user._id,
      ownerId: tool.ownerId,
      startDate: start,
      endDate: end,
      totalAmount,
      serviceFee,
      depositAmount,
      pickupMethod,
      deliveryAddress: resolvedDeliveryAddress,
      notes,
      status: 'pending',
    });

    // Send notification to tool owner
    await Notification.create({
      userId: tool.ownerId,
      type: 'booking_request',
      message: `New booking request for "${tool.name}" from ${req.user.name}`,
      link: '/owner/requests',
    });

    const populated = await Booking.findById(booking._id)
      .populate('toolId', 'name images pricePerDay')
      .populate('ownerId', 'name phone');

    res.status(201).json({ booking: populated });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/bookings/:id/accept
 * @desc    Owner accepts a booking request
 * @access  Private + Owner Mode
 */
router.patch('/:id/accept', protect, requireOwnerMode, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('toolId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (booking.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ message: `Cannot accept booking in status '${booking.status}'` });
    }

    booking.status = 'accepted';
    await booking.save();

    // Create payment transaction record
    await Payment.create({
      bookingId: booking._id,
      ownerId: booking.ownerId,
      renterId: booking.renterId,
      amount: booking.totalAmount,
      serviceFee: booking.serviceFee,
      netAmount: booking.totalAmount - booking.serviceFee,
      type: 'rental',
      status: 'completed',
    });

    // Notify renter
    await Notification.create({
      userId: booking.renterId,
      type: 'booking_accepted',
      message: `Your booking for "${booking.toolId?.name}" was accepted!`,
      link: '/bookings',
    });

    res.json({ booking });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/bookings/:id/decline
 * @desc    Owner declines a booking request
 * @access  Private + Owner Mode
 */
router.patch('/:id/decline', protect, requireOwnerMode, async (req, res, next) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id).populate('toolId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (booking.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    booking.status = 'declined';
    booking.declineReason = reason || '';
    await booking.save();

    // Notify renter
    await Notification.create({
      userId: booking.renterId,
      type: 'booking_declined',
      message: `Your booking request for "${booking.toolId?.name}" was declined`,
      link: '/bookings',
    });

    res.json({ booking });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/bookings/:id/cancel
 * @desc    Renter or owner cancels a booking
 * @access  Private
 */
router.patch('/:id/cancel', protect, async (req, res, next) => {
  try {
    const { reason } = req.body;
    const booking = await Booking.findById(req.params.id).populate('toolId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const isRenter = booking.renterId.toString() === req.user._id.toString();
    const isOwner = booking.ownerId.toString() === req.user._id.toString();
    if (!isRenter && !isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (['completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({ message: `Cannot cancel booking in status '${booking.status}'` });
    }

    booking.status = 'cancelled';
    booking.cancelReason = reason || '';
    await booking.save();

    // Notify the other party
    const notifyUser = isRenter ? booking.ownerId : booking.renterId;
    await Notification.create({
      userId: notifyUser,
      type: 'booking_cancelled',
      message: `Booking for "${booking.toolId?.name}" was cancelled`,
      link: isRenter ? '/owner/requests' : '/bookings',
    });

    res.json({ booking });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   PATCH /api/bookings/:id/complete
 * @desc    Mark booking as completed
 * @access  Private
 */
router.patch('/:id/complete', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('toolId');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    const isRenter = booking.renterId.toString() === req.user._id.toString();
    const isOwner = booking.ownerId.toString() === req.user._id.toString();
    if (!isRenter && !isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    booking.status = 'completed';
    await booking.save();

    res.json({ booking });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
