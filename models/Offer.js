const mongoose = require('mongoose');

const offerSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide offer title'],
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
    },
    offerType: {
      type: String,
      enum: ['with_coupon', 'without_coupon'],
      default: 'with_coupon',
    },
    hasCoupon: {
      type: Boolean,
      default: true,
    },
    code: {
      type: String,
      uppercase: true,
      trim: true,
      default: '',
    },
    discountType: {
      type: String,
      enum: ['percentage', 'flat'],
      default: 'percentage',
    },
    discountValue: {
      type: Number,
      required: [true, 'Please provide discount value'],
      min: 0,
    },
    minOrderValue: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxDiscount: {
      type: Number,
      default: null,
    },
    badge: {
      type: String,
      default: 'LIMITED TIME',
      trim: true,
    },
    image: {
      type: String,
      default: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80',
    },
    validTill: {
      type: String,
      default: 'Limited Period Offer',
      trim: true,
    },
    validUntilDate: {
      type: Date,
      default: null,
    },
    terms: {
      type: String,
      default: 'Applicable on select authentic 1-gram gold covering jewellery. Cannot be clubbed with other promotional codes.',
      trim: true,
    },
    category: {
      type: String,
      default: 'All',
      trim: true,
    },
    selectedProducts: [
      {
        type: String,
      },
    ],
    applyToAllInCategory: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 1,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Offer', offerSchema);
