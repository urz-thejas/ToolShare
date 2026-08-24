const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    toolId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tool', required: true, index: true },
    renterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    totalAmount: { type: Number, required: true },
    serviceFee: { type: Number, required: true },
    depositAmount: { type: Number, default: 0 },
    pickupMethod: { type: String, enum: ['pickup', 'delivery'], default: 'pickup' },
    deliveryAddress: {
      addressLine: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      postalCode: { type: String, default: '' },
      instructions: { type: String, default: '' },
    },
    notes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'active', 'completed', 'cancelled'],
      default: 'pending',
      index: true,
    },
    declineReason: { type: String, default: '' },
    cancelReason: { type: String, default: '' },
    hasReview: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Booking', bookingSchema);
