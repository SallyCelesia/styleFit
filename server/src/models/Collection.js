import mongoose from 'mongoose';

const collectionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true },
  title: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  image: { type: String, required: true, trim: true },
  link: { type: String, required: true, trim: true },
}, {
  timestamps: true,
  versionKey: false,
  id: false,
});

const Collection = mongoose.model('Collection', collectionSchema);
export default Collection;