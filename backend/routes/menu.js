const express = require('express');
const { body, validationResult } = require('express-validator');
const MenuItem = require('../models/MenuItem');
const Shop = require('../models/Shop');
const { protect, requireRole } = require('../middleware/auth');
const { upload, setUploadType, getFileUrl } = require('../middleware/upload');

const router = express.Router();

// @route   GET /api/menu/:shopId
router.get('/:shopId', async (req, res) => {
  try {
    const items = await MenuItem.find({ shop: req.params.shopId }).sort({ category: 1, name: 1 });
    res.json({ success: true, items });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

// @route   POST /api/menu
router.post('/',
  protect,
  requireRole('shopkeeper', 'creator'),
  setUploadType('menu'),
  upload.single('image'),
  [
    body('shopId').notEmpty().withMessage('Shop ID required'),
    body('name').trim().notEmpty().withMessage('Item name required'),
    body('price').isNumeric().withMessage('Valid price required')
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    try {
      const { shopId, name, description, price, category, isVeg } = req.body;

      const shop = await Shop.findById(shopId);
      if (!shop) return res.status(404).json({ error: 'Shop not found.' });

      const isOwner = shop.owner.toString() === req.user._id.toString();
      if (!isOwner && req.user.role !== 'creator') {
        return res.status(403).json({ error: 'Not authorized.' });
      }

      const image = req.file
        ? { url: getFileUrl(req, req.file.filename, 'menu'), publicId: req.file.filename }
        : { url: '', publicId: '' };

      const item = await MenuItem.create({
        shop: shopId, name, description, price: parseFloat(price),
        category, isVeg: isVeg === 'true' || isVeg === true, image
      });

      res.status(201).json({ success: true, item });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'Server error.' });
    }
  }
);

// @route   PUT /api/menu/:id
router.put('/:id',
  protect,
  requireRole('shopkeeper', 'creator'),
  setUploadType('menu'),
  upload.single('image'),
  async (req, res) => {
    try {
      const item = await MenuItem.findById(req.params.id).populate('shop');
      if (!item) return res.status(404).json({ error: 'Menu item not found.' });

      const isOwner = item.shop.owner.toString() === req.user._id.toString();
      if (!isOwner && req.user.role !== 'creator') {
        return res.status(403).json({ error: 'Not authorized.' });
      }

      const updates = { ...req.body };
      if (req.body.price) updates.price = parseFloat(req.body.price);
      if (req.file) {
        updates.image = { url: getFileUrl(req, req.file.filename, 'menu'), publicId: req.file.filename };
      }

      const updated = await MenuItem.findByIdAndUpdate(req.params.id, updates, { new: true });
      res.json({ success: true, item: updated });
    } catch (error) {
      res.status(500).json({ error: 'Server error.' });
    }
  }
);

// @route   DELETE /api/menu/:id
router.delete('/:id', protect, requireRole('shopkeeper', 'creator'), async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id).populate('shop');
    if (!item) return res.status(404).json({ error: 'Menu item not found.' });

    const isOwner = item.shop.owner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'creator') {
      return res.status(403).json({ error: 'Not authorized.' });
    }

    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Menu item deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Server error.' });
  }
});

module.exports = router;
