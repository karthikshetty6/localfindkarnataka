const express = require('express');
const User = require('../models/User');
const Shop = require('../models/Shop');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/favorites
router.get('/favorites', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'favorites',
      match: { status: 'approved' },
      select: 'name category images avgRating reviewCount address contact openingHours closingHours'
    });
    res.json({ success: true, favorites: user.favorites });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   POST /api/users/favorites/:shopId
router.post('/favorites/:shopId', protect, async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.shopId);
    if (!shop) return res.status(404).json({ error: 'Shop not found.' });

    const user = await User.findById(req.user._id);
    if (user.favorites.includes(req.params.shopId)) {
      return res.status(400).json({ error: 'Shop already in favorites.' });
    }

    user.favorites.push(req.params.shopId);
    await user.save();

    res.json({ success: true, message: 'Added to favorites.', favorites: user.favorites });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   DELETE /api/users/favorites/:shopId
router.delete('/favorites/:shopId', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.favorites = user.favorites.filter(fav => fav.toString() !== req.params.shopId);
    await user.save();
    res.json({ success: true, message: 'Removed from favorites.', favorites: user.favorites });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   GET /api/users/my-reviews
router.get('/my-reviews', protect, async (req, res) => {
  try {
    const Review = require('../models/Review');
    const reviews = await Review.find({ user: req.user._id })
      .populate('shop', 'name category images')
      .sort({ createdAt: -1 });
    res.json({ success: true, reviews });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
