const mongoose = require('mongoose');

const exchangeSchema = new mongoose.Schema(
  {
    // Auto-generated readable reference (e.g. EXC-2026-001)
    requestNumber: {
      type: String,
      required: true,
      unique: true,
    },

    // Reference to the original order
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: false,
    },
    orderNumber: {
      type: String,
      required: [true, 'Original order number is required'],
    },

    // Customer details (denormalised for easy admin display)
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
    },
    customerEmail: {
      type: String,
      required: [true, 'Customer email is required'],
    },
    customerPhone: {
      type: String,
      default: '',
    },

    // Shipping city/state (for admin reference)
    shippingCity: {
      type: String,
      default: '',
    },
    shippingState: {
      type: String,
      default: '',
    },

    // The product being exchanged
    productName: {
      type: String,
      required: [true, 'Product name is required'],
    },
    originalAmount: {
      type: Number,
      required: [true, 'Original amount is required'],
      min: 0,
    },

    // Reason category
    reason: {
      type: String,
      enum: [
        'Size Issue',
        'Colour Mismatch',
        'Defective Product',
        'Wrong Item Delivered',
        'Wrong Size Delivered',
        'Damaged in Transit',
        'Other',
      ],
      required: [true, 'Exchange reason is required'],
    },

    // Detailed description from the customer
    description: {
      type: String,
      default: '',
    },

    // What the customer wants in exchange
    requestedProduct: {
      type: String,
      required: [true, 'Requested replacement product is required'],
    },

    // Admin workflow status
    status: {
      type: String,
      enum: ['Pending Review', 'Approved', 'Rejected', 'Exchanged'],
      default: 'Pending Review',
    },

    // Admin notes (internal)
    adminNotes: {
      type: String,
      default: '',
    },

    // Timestamps for resolution
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Auto-generate requestNumber before saving a new doc
exchangeSchema.pre('save', async function (next) {
  if (!this.isNew) return next();
  const year = new Date().getFullYear();
  const count = await mongoose.model('Exchange').countDocuments();
  const seq = String(count + 1).padStart(3, '0');
  this.requestNumber = `EXC-${year}-${seq}`;
  next();
});

module.exports = mongoose.model('Exchange', exchangeSchema);

