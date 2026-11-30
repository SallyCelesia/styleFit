import mongoose from 'mongoose';

const outfitComponentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true, trim: true },
  type: { type: String, required: true, enum: ['Neck', 'Sleeve', 'Bottom'] },
  description: { type: String, required: true, trim: true },
  image: { type: String, required: true },
}, { timestamps: true, versionKey: false });

export default mongoose.model('OutfitComponent', outfitComponentSchema);
