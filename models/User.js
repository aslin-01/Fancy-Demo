const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please add a valid email'],
    },
    password: {
      type: String,
      default: 'cfhandlooms2026',
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      default: 'Authorized Customer',
    },
    canAccessWebsite: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['Active', 'Suspended'],
      default: 'Active',
    },
    allowedPages: {
      type: [String],
      default: ['dashboard', 'products', 'low-stock', 'orders', 'returns', 'hero-banner', 'offers', 'user-access'],
    },
    phone: {
      type: String,
      default: '',
    },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      pin: { type: String, default: '' },
    },
    avatar: {
      type: String,
      default: '',
    },
    wishlist: {
      type: [String],
      default: [],
    },
    cart: {
      type: [
        {
          productId: { type: String, required: true },
          qty: { type: Number, default: 1, min: 1 },
        },
      ],
      default: [],
    },
    passwordSet: {
      type: Boolean,
      default: false,
    },
    otpCode: {
      type: String,
      default: null,
      select: false,
    },
    otpExpires: {
      type: Date,
      default: null,
      select: false,
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  if (!this.password) {
    this.password = 'cfhandlooms2026';
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
