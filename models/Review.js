const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
      index: true,
    },
    productSku: {
      type: String,
      default: '',
      trim: true,
      index: true,
    },
    productName: {
      type: String,
      default: '',
      trim: true,
    },
    productImage: {
      type: String,
      default: '',
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    customerName: {
      type: String,
      required: [true, 'Reviewer name is required'],
      trim: true,
    },
    customerEmail: {
      type: String,
      required: [true, 'Reviewer email is required'],
      lowercase: true,
      trim: true,
    },
    rating: {
      type: Number,
      required: [true, 'Star rating is required'],
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      default: '',
      trim: true,
      maxlength: 140,
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      trim: true,
      maxlength: 1500,
    },
    status: {
      type: String,
      enum: ['Pending', 'Posted', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    adminNote: {
      type: String,
      default: '',
      trim: true,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

reviewSchema.index({ productId: 1, status: 1, createdAt: -1 });
reviewSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
