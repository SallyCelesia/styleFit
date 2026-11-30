import mongoose from 'mongoose';

const designRequestSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, index: true },
  customerId: { type: String, required: true, index: true },
  customerName: { type: String, default: '' },
  customerEmail: { type: String, default: '' },
  productName: { type: String, required: true, trim: true },
  productImage: { type: String, default: '' },
  category: { type: String, default: '' },
  styleName: { type: String, default: '' },
  size: { type: String, default: '' },
  color: { type: String, default: '' },
  measurements: { type: mongoose.Schema.Types.Mixed, default: {} },
  stylePreferences: { type: mongoose.Schema.Types.Mixed, default: {} },
  suggestion: { type: String, default: '' },
  referenceImage: { type: mongoose.Schema.Types.Mixed, default: null },
  requestCount: { type: Number, default: 1, min: 1, max: 3 },
  revisions: { type: [mongoose.Schema.Types.Mixed], default: [] },
  status: { type: String, enum: ['pending', 'approved', 'needs-response', 'accepted', 'cancelled'], default: 'pending' },

  designerRespondedAt: { type: Number },
}, { timestamps: true, versionKey: false });

export default mongoose.model('DesignRequest', designRequestSchema);
