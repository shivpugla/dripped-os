import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    gender: {
      type: String,
      enum: ['male', 'female', 'unisex'],
      required: true,
    },
    skinToneHex: { type: String, default: '' },
    undertone: {
      type: String,
      enum: ['warm', 'cool', 'neutral', 'olive', ''],
      default: '',
    },
    bodyShape: { type: String, default: '' },
    faceShape: { type: String, default: '' },
    profileImageUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);