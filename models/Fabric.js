const mongoose = require('mongoose');

const fabricSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide fabric weave name'],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Fabric', fabricSchema);
