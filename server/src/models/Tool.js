const mongoose = require('mongoose');

const toolSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    images: [{ type: String }],
    pricePerDay: { type: Number, required: true, min: 0 },
    depositAmount: { type: Number, default: 0, min: 0 },
    minRentalDays: { type: Number, default: 1, min: 1 },
    maxRentalDays: { type: Number },
    status: { type: String, enum: ['active', 'paused', 'deleted'], default: 'active', index: true },
    location: {
      address: { type: String, default: '' },
      city: { type: String, required: true },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    pickupInstructions: { type: String, default: '' },
    avgRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Search text index
toolSchema.index({ name: 'text', description: 'text' });

module.exports = mongoose.model('Tool', toolSchema);
