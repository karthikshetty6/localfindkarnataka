const mongoose = require('mongoose');

const shopSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Shop name is required'],
    trim: true,
    maxlength: [200, 'Shop name cannot exceed 200 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Grocery', 'Restaurant', 'Bakery', 'Pharmacy', 'Electronics',
      'Clothing', 'Vegetables & Fruits', 'Dairy', 'Sweets & Desserts',
      'Hardware', 'Stationery', 'Salon & Spa', 'Medical', 'Bookstore',
      'Mobile & Accessories', 'Jewellery', 'Footwear', 'Toys', 'Sports',
      'Furniture', 'Auto Parts', 'Flowers', 'Gifts', 'Pet Store', 'Other'
    ]
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    district: { type: String, required: true },
    state: { type: String, default: 'Karnataka' },
    pincode: { type: String, required: true },
    fullAddress: { type: String }
  },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  contact: {
    phone: { type: String, required: true },
    altPhone: { type: String },
    email: { type: String },
    website: { type: String }
  },
  openingHours: {
    type: String,
    required: [true, 'Opening hours required']
  },
  closingHours: {
    type: String,
    required: [true, 'Closing hours required']
  },
  workingDays: {
    type: [String],
    default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  },
  images: [{
    url: String,
    publicId: String
  }],
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  rejectionReason: {
    type: String,
    default: ''
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  avgRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  isFeatured: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Index for geospatial queries and text search
shopSchema.index({ 'location.lat': 1, 'location.lng': 1 });
shopSchema.index({ name: 'text', description: 'text', category: 'text' });

module.exports = mongoose.model('Shop', shopSchema);
