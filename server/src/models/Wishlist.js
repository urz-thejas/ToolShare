const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    toolId: { type: mongoose.Schema.Types.ObjectId, ref: 'Tool', required: true },
  },
  { timestamps: true }
);

wishlistSchema.index({ userId: 1, toolId: 1 }, { unique: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);
