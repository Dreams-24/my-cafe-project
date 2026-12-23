const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ['lounge', 'drink', 'snack'],
    },
    price: { type: Number, required: true, min: 0 },
    priceLabel: { type: String, default: '' },
    image: { type: String, required: true },
    description: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Product', productSchema);
