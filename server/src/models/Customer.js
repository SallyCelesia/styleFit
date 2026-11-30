import mongoose from 'mongoose';

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  // Every account is stored here. Sign-up always makes a 'customer'; 'admin' accounts are created only by the seed script.
  role: { type: String, enum: ['customer', 'admin'], default: 'customer', required: true },
}, { timestamps: true, versionKey: false });

export default mongoose.model('Customer', customerSchema);
