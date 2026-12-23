const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    image: { type: String, required: true },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    process: { type: String, required: true },
    ingredients: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Recipe', recipeSchema);
