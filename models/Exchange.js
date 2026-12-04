const mongoose = require('mongoose');

const exchangeSchema = new mongoose.Schema(
  {
    // Auto-generated readable reference (e.g. EXC-2026-001)
    requestNumber: {
      type: String,
      required: true,
      unique: true,
    },
    // Unique voucher/credit code created once owner verifies returned item & unlocks product purchase
    exchangeId: {
      type: String,
      unique: true,
      sparse: true,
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

    // Shipping address snapshot
    shippingCity: {
      type: String,
      default: '',
    },
    shippingState: {
      type: String,
      default: '',
    },

    // The delivered product being exchanged
    originalProductId: {
      type: String,
      default: '',
    },
    productName: {
      type: String,
      required: [true, 'Product name is required'],
    },
    itemImage: {
      type: String,
      default: '',
    },
    qty: {
      type: Number,
      default: 1,
      min: 1,
    },
    originalAmount: {
      type: Number,
      required: [true, 'Original amount is required'],
      min: 0,
    },
    selectedItems: [
      {
        productId: { type: String, default: '' },
        productName: { type: String, required: true },
        itemImage: { type: String, default: '' },
        qty: { type: Number, default: 1, min: 1 },
        unitPrice: { type: Number, default: 0, min: 0 },
        lineTotal: { type: Number, default: 0, min: 0 },
      },
    ],
    deliveredAt: {
      type: Date,
      default: null,
    },

    // Reason category & customer details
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
    description: {
      type: String,
      default: '',
    },
    proofImage: {
      type: String,
      default: '',
    },

    // Selected replacement product (filled ONLY after owner approves inspection)
    requestedProduct: {
      type: String,
      default: '',
    },
    replacementProductId: {
      type: String,
      default: '',
    },
    replacementProductName: {
      type: String,
      default: '',
    },
    replacementProductImage: {
      type: String,
      default: '',
    },
    replacementAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    extraAmountPaid: {
      type: Number,
      default: 0,
      min: 0,
    },
    extraPaymentMethod: {
      type: String,
      enum: ['', 'upi', 'card', 'netbanking'],
      default: '',
    },
    extraPaymentStatus: {
      type: String,
      enum: ['Not Required', 'Pending', 'Paid'],
      default: 'Not Required',
    },
    extraPaymentRef: {
      type: String,
      default: '',
    },
    replacementOrderNumber: {
      type: String,
      default: '',
    },
    replacementTrackingNumber: {
      type: String,
      default: '',
    },

    // Full multi-stage exchange workflow status
    status: {
      type: String,
      enum: [
        'Pending Review',
        'Approved',
        'Approved for Return',
        'Product Received',
        'Selection Unlocked',
        'Replacement Ordered',
        'Exchanged',
        'Rejected',
        'Inspection Rejected',
      ],
      default: 'Pending Review',
    },

    // Admin / owner review or inspection notes
    adminNotes: {
      type: String,
      default: '',
    },

    // Stage timestamps
    requestedAt: {
      type: Date,
      default: Date.now,
    },
    approvedAt: {
      type: Date,
      default: null,
    },
    returnedAt: {
      type: Date,
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    replacementSelectedAt: {
      type: Date,
      default: null,
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Auto-generate unique requestNumber before validation so required check always succeeds
exchangeSchema.pre('validate', async function (next) {
  if (!this.isNew || this.requestNumber) return next();
  const year = new Date().getFullYear();
  const prefix = `EXC-${year}-`;
  const latest = await mongoose
    .model('Exchange')
    .findOne({ requestNumber: new RegExp(`^${prefix}\\d+$`) })
    .sort({ createdAt: -1 })
    .select('requestNumber')
    .lean();
  let nextNum = 1;
  if (latest?.requestNumber) {
    const parsed = parseInt(latest.requestNumber.replace(prefix, ''), 10);
    if (!Number.isNaN(parsed)) nextNum = parsed + 1;
  }
  const seq = String(nextNum).padStart(3, '0');
  this.requestNumber = `${prefix}${seq}`;
  next();
});

module.exports = mongoose.model('Exchange', exchangeSchema);
