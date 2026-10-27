const mongoose = require('mongoose');

const occasionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide occasion name'],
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

module.exports = mongoose.model('Occasion', occasionSchema);
