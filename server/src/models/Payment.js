const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    renterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true },
    serviceFee: { type: Number, required: true },
    netAmount: { type: Number, required: true },
    type: { type: String, enum: ['rental', 'deposit', 'payout', 'refund'], default: 'rental' },
    status: { type: String, enum: ['pending', 'completed', 'failed', 'refunded'], default: 'completed' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Payment', paymentSchema);
