const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    location: { type: String, required: true, trim: true }, // city / area
    address: { type: String, required: true },
    rent: { type: Number, required: true, min: 0 },
    type: {
      type: String,
      enum: ['Apartment', 'House', 'Villa', 'Studio', 'PG'],
      default: 'Apartment'
    },
    bedrooms: { type: Number, default: 1 },
    bathrooms: { type: Number, default: 1 },
    area: { type: Number, default: 0 }, // sq ft
    images: [String],
    amenities: [String],
    available: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Property', propertySchema);
