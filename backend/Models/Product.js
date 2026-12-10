const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: { type: String, required: true },
  price: { type: Number, required: true, min: 0, validate: { validator: Number.isFinite, message: 'Price must be a finite number.' } },
  compareAtPrice: { type: Number, min: 0, validate: { validator: (value) => value == null || Number.isFinite(value), message: 'Compare-at price must be a finite number.' } },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true,
  },
  stock: { type: Number, required: true, default: 0, min: 0, validate: { validator: Number.isSafeInteger, message: 'Stock must be a whole number.' } },
  restockedOrders: { type: [mongoose.Schema.Types.ObjectId], default: [], select: false },
  images: [{ type: String, required: true }],
  ratings: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);
