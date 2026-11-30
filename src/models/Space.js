import mongoose from 'mongoose';

const spaceSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  kind: { type: String, required: true, enum: ['QUIET ZONE', 'COLLABORATION', 'INDIVIDUAL', 'OPEN STUDY'] },
  seats: { type: Number, required: true, min: 1 },
  floor: { type: String, required: true },
  hours: { type: String, default: '08:00 — 20:00' },
  image: { type: String, default: '' },
  tag: { type: String, default: '' },
  desc: { type: String, default: '' },
  active: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('Space', spaceSchema);
