const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  shop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    required: true
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    trim: true,
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  isEdited: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// One review per user per shop
reviewSchema.index({ user: 1, shop: 1 }, { unique: true });
reviewSchema.index({ shop: 1 });

// After saving a review, update shop's average rating
reviewSchema.post('save', async function() {
  await updateShopRating(this.shop);
});

reviewSchema.post('findOneAndDelete', async function(doc) {
  if (doc) await updateShopRating(doc.shop);
});

async function updateShopRating(shopId) {
  const Review = mongoose.model('Review');
  const Shop = mongoose.model('Shop');
  
  const stats = await Review.aggregate([
    { $match: { shop: shopId } },
    { $group: { _id: '$shop', avgRating: { $avg: '$rating' }, count: { $sum: 1 } } }
  ]);

  if (stats.length > 0) {
    await Shop.findByIdAndUpdate(shopId, {
      avgRating: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].count
    });
  } else {
    await Shop.findByIdAndUpdate(shopId, { avgRating: 0, reviewCount: 0 });
  }
}

module.exports = mongoose.model('Review', reviewSchema);
