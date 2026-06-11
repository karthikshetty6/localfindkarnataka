const express = require('express');
const { body, validationResult } = require('express-validator');
const Review = require('../models/Review');
const Shop = require('../models/Shop');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/reviews/:shopId
router.get('/:shopId', async (req, res) => {
  try {
    const reviews = await Review.find({ shop: req.params.shopId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   POST /api/reviews
router.post('/', protect, [
  body('shopId').notEmpty().withMessage('Shop ID required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
  body('comment').trim().notEmpty().withMessage('Review comment is required')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

  try {
    const { shopId, rating, comment } = req.body;

    const shop = await Shop.findById(shopId);
    if (!shop || shop.status !== 'approved') {
      return res.status(404).json({ error: 'Shop not found or not approved.' });
    }

    // Check if user already reviewed
    const existing = await Review.findOne({ user: req.user._id, shop: shopId });
    if (existing) {
      return res.status(400).json({ error: 'You have already reviewed this shop.' });
    }

    const review = await Review.create({
      user: req.user._id,
      shop: shopId,
      rating: parseInt(rating),
      comment
    });

    await review.populate('user', 'name avatar');

    // Notify shopkeeper
    const shopDoc = await Shop.findById(shopId).populate('owner');
    if (shopDoc && shopDoc.owner) {
      const User = require('../models/User');
      await User.findByIdAndUpdate(shopDoc.owner._id, {
        $push: {
          notifications: {
            message: `${req.user.name} left a ${rating}-star review on your shop "${shopDoc.name}".`,
            type: 'review'
          }
        }
      });
    }

    res.status(201).json({ success: true, review });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'You have already reviewed this shop.' });
    }
    console.error(error);
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   PUT /api/reviews/:id
router.put('/:id', protect, [
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating must be 1-5'),
  body('comment').optional().trim().notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found.' });

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'creator';
    if (!isOwner && !isAdmin) return res.status(403).json({ error: 'Not authorized.' });

    const { rating, comment } = req.body;
    if (rating) review.rating = parseInt(rating);
    if (comment) review.comment = comment;
    review.isEdited = true;
    await review.save();

    await review.populate('user', 'name avatar');
    res.json({ success: true, review });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   DELETE /api/reviews/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ error: 'Review not found.' });

    const isOwner = review.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'creator';
    if (!isOwner && !isAdmin) return res.status(403).json({ error: 'Not authorized.' });

    await Review.findOneAndDelete({ _id: req.params.id });
    res.json({ success: true, message: 'Review deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
