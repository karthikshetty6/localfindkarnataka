const express = require('express');
const User = require('../models/User');
const Shop = require('../models/Shop');
const Review = require('../models/Review');
const MenuItem = require('../models/MenuItem');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

// All admin routes require creator role
router.use(protect, requireRole('creator'));

// @route   GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalShopkeepers,
      totalShops,
      approvedShops,
      pendingShops,
      rejectedShops,
      totalReviews
    ] = await Promise.all([
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'shopkeeper' }),
      Shop.countDocuments(),
      Shop.countDocuments({ status: 'approved' }),
      Shop.countDocuments({ status: 'pending' }),
      Shop.countDocuments({ status: 'rejected' }),
      Review.countDocuments()
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalShopkeepers,
        totalShops,
        approvedShops,
        pendingShops,
        rejectedShops,
        totalReviews
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   GET /api/admin/shops
router.get('/shops', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Shop.countDocuments(filter);
    const shops = await Shop.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('owner', 'name email phone');

    res.json({ success: true, shops, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   PUT /api/admin/shops/:id/approve
router.put('/shops/:id/approve', async (req, res) => {
  try {
    const shop = await Shop.findByIdAndUpdate(
      req.params.id,
      { status: 'approved', rejectionReason: '' },
      { new: true }
    ).populate('owner');

    if (!shop) return res.status(404).json({ error: 'Shop not found.' });

    // Notify shopkeeper
    await User.findByIdAndUpdate(shop.owner._id, {
      $push: {
        notifications: {
          message: `🎉 Your shop "${shop.name}" has been approved! It is now visible to users.`,
          type: 'approval'
        }
      }
    });

    res.json({ success: true, shop, message: 'Shop approved successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   PUT /api/admin/shops/:id/reject
router.put('/shops/:id/reject', async (req, res) => {
  try {
    const { reason = 'Does not meet our guidelines.' } = req.body;

    const shop = await Shop.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected', rejectionReason: reason },
      { new: true }
    ).populate('owner');

    if (!shop) return res.status(404).json({ error: 'Shop not found.' });

    // Notify shopkeeper
    await User.findByIdAndUpdate(shop.owner._id, {
      $push: {
        notifications: {
          message: `❌ Your shop "${shop.name}" was rejected. Reason: ${reason}`,
          type: 'rejection'
        }
      }
    });

    res.json({ success: true, shop, message: 'Shop rejected.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   DELETE /api/admin/shops/:id
router.delete('/shops/:id', async (req, res) => {
  try {
    const shop = await Shop.findByIdAndDelete(req.params.id);
    if (!shop) return res.status(404).json({ error: 'Shop not found.' });

    // Clean up related data
    await Promise.all([
      MenuItem.deleteMany({ shop: req.params.id }),
      Review.deleteMany({ shop: req.params.id })
    ]);

    res.json({ success: true, message: 'Shop and all related data deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   PUT /api/admin/shops/:id/feature
router.put('/shops/:id/feature', async (req, res) => {
  try {
    const shop = await Shop.findByIdAndUpdate(
      req.params.id,
      { isFeatured: req.body.isFeatured },
      { new: true }
    );
    res.json({ success: true, shop });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const filter = { role: { $ne: 'creator' } };
    if (role) filter.role = role;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-password');

    res.json({ success: true, users, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   PUT /api/admin/users/:id/suspend
router.put('/users/:id/suspend', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    if (user.role === 'creator') return res.status(403).json({ error: 'Cannot suspend creator.' });

    user.isSuspended = !user.isSuspended;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isSuspended ? 'suspended' : 'unsuspended'} successfully.`,
      user
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    if (user.role === 'creator') return res.status(403).json({ error: 'Cannot delete creator account.' });

    await User.findByIdAndDelete(req.params.id);

    if (user.role === 'shopkeeper') {
      const userShops = await Shop.find({ owner: req.params.id });
      for (const shop of userShops) {
        await MenuItem.deleteMany({ shop: shop._id });
        await Review.deleteMany({ shop: shop._id });
      }
      await Shop.deleteMany({ owner: req.params.id });
    }

    res.json({ success: true, message: 'User deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   GET /api/admin/reviews
router.get('/reviews', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Review.countDocuments();
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('user', 'name email')
      .populate('shop', 'name');

    res.json({ success: true, reviews, total, page: parseInt(page) });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   DELETE /api/admin/reviews/:id
router.delete('/reviews/:id', async (req, res) => {
  try {
    const review = await Review.findOneAndDelete({ _id: req.params.id });
    if (!review) return res.status(404).json({ error: 'Review not found.' });
    res.json({ success: true, message: 'Review deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
