import mongoose from 'mongoose';

const colorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  hex: { type: String, required: true, match: /^#[0-9a-fA-F]{6}$/ },
}, { _id: false });

const dressSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  category: { type: String, default: '' },
  price: { type: Number, default: 0, min: 0 },
  oldPrice: { type: Number, default: 0, min: 0 },
  discount: { type: Number, default: 0, min: 0, max: 100 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviews: { type: Number, default: 0, min: 0 },
  fabric: { type: String, default: '' },
  sizes: { type: String, default: '' },
  color: { type: String, default: '' },
  tag: { type: String, default: '' },
  image: { type: String, default: '' },
  designEase: {
    bust: { type: Number, required: true, min: 0 },
    waist: { type: Number, required: true, min: 0 },
    hips: { type: Number, required: true, min: 0 },
  },
  colors: { type: [colorSchema], required: true, validate: (colors) => colors.length > 0 },
}, {
  timestamps: true,
  versionKey: false,
  id: false,
});

const Dress = mongoose.model('Dress', dressSchema);
export default Dress;