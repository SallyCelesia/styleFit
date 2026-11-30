import mongoose from 'mongoose';

const sizeChartSchema = new mongoose.Schema({
  size: { type: String, required: true, unique: true, enum: ['XS', 'S', 'M', 'L', 'XL'] },
  ukSize: { type: Number, required: true, min: 1 },
  bust: { type: Number, required: true, min: 1 },
  waist: { type: Number, required: true, min: 1 },
  hips: { type: Number, required: true, min: 1 },
}, {
  timestamps: true,
  versionKey: false,
  id: false,
});

const SizeChart = mongoose.model('SizeChart', sizeChartSchema);
export default SizeChart;