import mongoose from 'mongoose';

const measurementsSchema = new mongoose.Schema({
  height: { type: Number, required: true, min: 100, max: 240 },
  bust: { type: Number, required: true, min: 40, max: 200 },
  waist: { type: Number, required: true, min: 30, max: 200 },
  hips: { type: Number, required: true, min: 40, max: 220 },
}, { _id: false });

const fittingSessionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true },
  dressId: { type: String, required: true, trim: true, index: true },
  size: { type: String, required: true, enum: ['XS', 'S', 'M', 'L', 'XL'] },
  color: { type: String, required: true, trim: true },
  measurements: { type: measurementsSchema, required: true },
}, {
  timestamps: true,
  versionKey: false,
  id: false,
});

const FittingSession = mongoose.model('FittingSession', fittingSessionSchema);
export default FittingSession;