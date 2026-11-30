import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  space: { type: mongoose.Schema.Types.ObjectId, ref: 'Space', required: true, index: true },
  date: { type: String, required: true }, // YYYY-MM-DD in institution local time
  startTime: { type: String, required: true }, // HH:mm
  endTime: { type: String, required: true },
  status: { type: String, enum: ['confirmed', 'cancelled', 'checked_in', 'completed'], default: 'confirmed' },
  qrTokenHash: { type: String, select: false },
  checkedInAt: { type: Date, default: null }
}, { timestamps: true });

bookingSchema.index({ space: 1, date: 1, startTime: 1, endTime: 1, status: 1 });
export default mongoose.model('Booking', bookingSchema);
