const mongoose = require('mongoose');

const heroBannerSchema = new mongoose.Schema(
  {
    tag: {
      type: String,
      default: 'HANDWOVEN HERITAGE',
      trim: true,
    },
    cursive: {
      type: String,
      default: 'Handwoven Heritage',
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide banner headline/title'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Please provide banner image URL or upload an image'],
    },
    alt: {
      type: String,
      default: 'Madha Fancy 1-Gram Gold Covering Jewellery',
      trim: true,
    },
    primaryCta: {
      label: { type: String, default: 'Shop Now' },
      to: { type: String, default: '/shop' },
    },
    secondaryCta: {
      label: { type: String, default: 'Explore Silks' },
      to: { type: String, default: '/shop?category=Silk' },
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

module.exports = mongoose.model('HeroBanner', heroBannerSchema);
