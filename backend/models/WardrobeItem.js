import mongoose from 'mongoose';

const wardrobeItemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: ['top', 'bottom', 'footwear', 'outerwear', 'accessory'],
      required: true,
    },
    subCategory: { type: String, default: '' },
    primaryColor: { type: String, required: true },
    colorHex: { type: String, default: '' },
    fit: {
      type: String,
      enum: ['oversized', 'slim', 'regular', 'relaxed', ''],
      default: 'regular',
    },
    formality: {
      type: String,
      enum: ['casual', 'smart-casual', 'formal', 'streetwear', 'ethnic'],
      default: 'casual',
    },
    imageUrl: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model('WardrobeItem', wardrobeItemSchema);