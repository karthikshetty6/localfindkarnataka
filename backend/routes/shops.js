const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Shop = require('../models/Shop');
const { protect, requireRole, optionalAuth } = require('../middleware/auth');
const { upload, setUploadType, getFileUrl } = require('../middleware/upload');
const path = require('path');

const router = express.Router();

const handleValidation = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });
  return null;
};

// @route   GET /api/shops
// @desc    Get all approved shops with filters
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { search, category, district, minRating, sort = 'createdAt', page = 1, limit = 12 } = req.query;

    const filter = { status: 'approved' };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'address.city': { $regex: search, $options: 'i' } },
        { 'address.district': { $regex: search, $options: 'i' } }
      ];
    }
    if (category) filter.category = category;
    if (district) filter['address.district'] = { $regex: district, $options: 'i' };
    if (minRating) filter.avgRating = { $gte: parseFloat(minRating) };

    const sortOptions = {
      newest: { createdAt: -1 },
      rating: { avgRating: -1 },
      name: { name: 1 }
    };
    const sortBy = sortOptions[sort] || { createdAt: -1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Shop.countDocuments(filter);
    const shops = await Shop.find(filter)
      .sort(sortBy)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('owner', 'name email');

    res.json({
      success: true,
      shops,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   GET /api/shops/featured
router.get('/featured', async (req, res) => {
  try {
    const shops = await Shop.find({ status: 'approved', isFeatured: true })
      .sort({ avgRating: -1 })
      .limit(6);

    // If not enough featured, fill with top-rated
    if (shops.length < 6) {
      const more = await Shop.find({
        status: 'approved',
        _id: { $nin: shops.map(s => s._id) }
      }).sort({ avgRating: -1, reviewCount: -1 }).limit(6 - shops.length);
      shops.push(...more);
    }

    res.json({ success: true, shops });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   GET /api/shops/my-shops (shopkeeper's own shops)
router.get('/my-shops', protect, requireRole('shopkeeper', 'creator'), async (req, res) => {
  try {
    const shops = await Shop.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, shops });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   GET /api/shops/:id
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id).populate('owner', 'name email phone');
    if (!shop) return res.status(404).json({ error: 'Shop not found.' });
    if (shop.status !== 'approved' && (!req.user || (req.user.role !== 'creator' && shop.owner.toString() !== req.user._id.toString()))) {
      return res.status(403).json({ error: 'This shop is not yet approved.' });
    }
    res.json({ success: true, shop });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   POST /api/shops
// @desc    Create a new shop (shopkeeper only)
router.post('/',
  protect,
  requireRole('shopkeeper', 'creator'),
  setUploadType('shops'),
  upload.array('images', 10),
  [
    body('name').trim().notEmpty().withMessage('Shop name is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('street').notEmpty().withMessage('Street address is required'),
    body('city').notEmpty().withMessage('City is required'),
    body('district').notEmpty().withMessage('District is required'),
    body('pincode').notEmpty().withMessage('Pincode is required'),
    body('phone').notEmpty().withMessage('Contact phone is required'),
    body('lat').notEmpty().withMessage('Latitude is required'),
    body('lng').notEmpty().withMessage('Longitude is required'),
    body('openingHours').notEmpty().withMessage('Opening hours required'),
    body('closingHours').notEmpty().withMessage('Closing hours required'),
  ],
  async (req, res) => {
    const err = handleValidation(req, res);
    if (err) return;

    try {
      const { name, category, description, street, city, district, pincode, fullAddress,
        phone, altPhone, email: contactEmail, website,
        lat, lng, openingHours, closingHours, workingDays } = req.body;

      const images = (req.files || []).map(file => ({
        url: getFileUrl(req, file.filename, 'shops'),
        publicId: file.filename
      }));

      const shop = await Shop.create({
        name, category, description,
        address: { street, city, district, state: 'Karnataka', pincode, fullAddress },
        location: { lat: parseFloat(lat), lng: parseFloat(lng) },
        contact: { phone, altPhone, email: contactEmail, website },
        openingHours, closingHours,
        workingDays: workingDays ? JSON.parse(workingDays) : undefined,
        images,
        owner: req.user._id,
        status: 'pending'
      });

      res.status(201).json({ success: true, shop, message: 'Shop submitted for approval.' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error creating shop.' });
    }
  }
);

// @route   PUT /api/shops/:id
router.put('/:id',
  protect,
  setUploadType('shops'),
  upload.array('images', 10),
  async (req, res) => {
    try {
      const shop = await Shop.findById(req.params.id);
      if (!shop) return res.status(404).json({ error: 'Shop not found.' });

      const isOwner = shop.owner.toString() === req.user._id.toString();
      const isAdmin = req.user.role === 'creator';

      if (!isOwner && !isAdmin) {
        return res.status(403).json({ error: 'Not authorized to edit this shop.' });
      }

      const updates = { ...req.body };

      if (req.files && req.files.length > 0) {
        const newImages = req.files.map(file => ({
          url: getFileUrl(req, file.filename, 'shops'),
          publicId: file.filename
        }));
        updates.images = [...(shop.images || []), ...newImages];
      }

      if (req.body.street) {
        updates.address = {
          street: req.body.street,
          city: req.body.city,
          district: req.body.district,
          state: 'Karnataka',
          pincode: req.body.pincode,
          fullAddress: req.body.fullAddress
        };
      }

      if (req.body.lat && req.body.lng) {
        updates.location = { lat: parseFloat(req.body.lat), lng: parseFloat(req.body.lng) };
      }

      const updatedShop = await Shop.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
      res.json({ success: true, shop: updatedShop });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error.' });
    }
  }
);

// @route   DELETE /api/shops/:id/image
router.delete('/:id/image', protect, async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id);
    if (!shop) return res.status(404).json({ error: 'Shop not found.' });

    const isOwner = shop.owner.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'creator';
    if (!isOwner && !isAdmin) return res.status(403).json({ error: 'Not authorized.' });

    const { publicId } = req.body;
    shop.images = shop.images.filter(img => img.publicId !== publicId);
    await shop.save();

    res.json({ success: true, message: 'Image removed.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   DELETE /api/shops/:id
router.delete('/:id', protect, requireRole('creator'), async (req, res) => {
  try {
    const shop = await Shop.findByIdAndDelete(req.params.id);
    if (!shop) return res.status(404).json({ error: 'Shop not found.' });
    res.json({ success: true, message: 'Shop deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
