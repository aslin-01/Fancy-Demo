const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide product name'],
      trim: true,
    },
    sku: {
      type: String,
      required: [true, 'Please provide product SKU'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Please provide category'],
      
      default: 'Silk',
    },
    fabric: {
      type: String,
      default: 'Pure Silk',
    },
    color: {
      type: String,
      default: 'Multicolor',
    },
    colors: [
      {
        id: String,
        name: String,
        code: String,
        images: [String],
      },
    ],
    occasion: {
      type: String,
      default: 'Festive',
    },
    price: {
      type: Number,
      required: [true, 'Please provide selling price'],
      min: 0,
    },
    mrp: {
      type: Number,
      required: [true, 'Please provide MRP price'],
      min: 0,
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 0,
      max: 5,
    },
    reviews: {
      type: Number,
      default: 0,
      min: 0,
    },
    image: {
      type: String,
      required: [true, 'Please provide product image URL'],
    },
    drapeImage: {
      type: String,
      default: '',
    },
    gallery: [{ type: String }],
    description: {
      type: String,
      default: '',
    },
    length: {
      type: String,
      default: '6.3 metres (with blouse piece)',
    },
    blousePiece: {
      type: String,
      default: 'Included — running blouse',
    },
    washCare: {
      type: String,
      default: 'Dry clean only',
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    stockCount: {
      type: Number,
      default: 25,
      min: 0,
    },
    lowStockAlert: {
      type: Number,
      default: 10,
      min: 0,
    },
    isBestSeller: {
      type: Boolean,
      default: false,
    },
    isNewArrival: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Virtual discount percentage
productSchema.virtual('discountPercent').get(function () {
  if (this.mrp && this.mrp > this.price) {
    return Math.round(((this.mrp - this.price) / this.mrp) * 100);
  }
  return 0;
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

productSchema.index({ createdAt: -1 });
productSchema.index({ category: 1, inStock: 1 });
productSchema.index({ price: 1 });

module.exports = mongoose.model('Product', productSchema);
