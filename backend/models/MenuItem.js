const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  shop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Shop',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
    maxlength: [150, 'Item name cannot exceed 150 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters'],
    default: ''
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  category: {
    type: String,
    default: 'General'
  },
  image: {
    url: { type: String, default: '' },
    publicId: { type: String, default: '' }
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  isVeg: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

menuItemSchema.index({ shop: 1 });

module.exports = mongoose.model('MenuItem', menuItemSchema);
