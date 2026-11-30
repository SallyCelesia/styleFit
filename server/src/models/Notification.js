import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  customerId: { type: String, required: true, index: true },
  designRequestId: { type: String, required: true, index: true },
  status: { type: String, required: true },
  productName: { type: String, required: true },
  productImage: { type: String, default: '' },
  category: { type: String, default: '' },
  suggestion: { type: String, default: '' },
  requestCount: { type: Number, default: 1 },
  createdAt: { type: Date, default: Date.now, index: true },
}, { timestamps: true, versionKey: false });

notificationSchema.index({ customerId: 1, createdAt: -1 });
export default mongoose.model('Notification', notificationSchema);
