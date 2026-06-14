const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    image_url: {
      type: String,
      default: null
    },
    description: {
      type: String,
      default: null
    },
    cuisine: {
      type: String,
      default: null
    },
    course: {
      type: String,
      default: null
    },
    diet: {
      type: String,
      default: null
    },
    prep_time: {
      type: String,
      default: null
    },
    ingredients: {
      type: String,
      default: null
    },
    instructions: {
      type: String,
      default: null
    },
    allergen_score: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    matched_allergens: {
      type: [String],
      default: []
    },
    safe_alternatives: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

// Index for faster queries
foodSchema.index({ name: 'text', allergen_score: 1 });

module.exports = mongoose.model('Food', foodSchema);
