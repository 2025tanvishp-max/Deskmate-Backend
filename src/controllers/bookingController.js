import crypto from 'node:crypto';
import QRCode from 'qrcode';
import Booking from '../models/Booking.js';
import Space from '../models/Space.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(Date.parse(`${value}T00:00:00`));
const validTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value || '');

export const createBooking = asyncHandler(async (req, res) => {
  const { spaceId, date, startTime, endTime } = req.body;
  if (!spaceId || !validDate(date) || !validTime(startTime) || !validTime(endTime) || startTime >= endTime)
    return res.status(400).json({ message: 'Provide a space, valid date and valid start/end times.' });
  const space = await Space.findOne({ _id: spaceId, active: true });
  if (!space) return res.status(404).json({ message: 'This workspace is unavailable.' });
  const overlap = await Booking.findOne({
    space: spaceId, date, status: { $in: ['confirmed', 'checked_in'] },
    startTime: { $lt: endTime }, endTime: { $gt: startTime }
  });
  if (overlap) return res.status(409).json({ message: 'That space is already reserved for part of this time.' });

  const rawQrToken = crypto.randomBytes(32).toString('hex');
  const qrTokenHash = crypto.createHash('sha256').update(rawQrToken).digest('hex');
  const booking = await Booking.create({ user: req.user._id, space: spaceId, date, startTime, endTime, qrTokenHash });
  await booking.populate('space', 'name kind floor seats image');
  const qrDataUrl = await QRCode.toDataURL(`DESKMATE:${booking._id}:${rawQrToken}`, { width: 280, margin: 1 });
  res.status(201).json({ message: 'Workspace reserved.', booking, qrDataUrl });
});

export const myBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id }).populate('space', 'name kind floor image').sort({ date: -1, startTime: -1 });
  res.json({ count: bookings.length, bookings });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
  if (!booking) return res.status(404).json({ message: 'Booking not found.' });
  if (booking.status !== 'confirmed') return res.status(400).json({ message: 'Only confirmed bookings can be cancelled.' });
  booking.status = 'cancelled';
  booking.qrTokenHash = undefined;
  await booking.save();
  res.json({ message: 'Booking cancelled.', booking });
});

export const checkIn = asyncHandler(async (req, res) => {
  const { qrPayload } = req.body;
  if (typeof qrPayload !== 'string' || !qrPayload.startsWith('DESKMATE:')) return res.status(400).json({ message: 'Invalid DeskMate QR code.' });
  const [, bookingId, rawToken] = qrPayload.split(':');
  if (!bookingId || !rawToken) return res.status(400).json({ message: 'Malformed QR payload.' });
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const booking = await Booking.findById(bookingId).select('+qrTokenHash').populate('user', 'name email').populate('space', 'name floor');
  if (!booking || !booking.qrTokenHash || !crypto.timingSafeEqual(Buffer.from(tokenHash), Buffer.from(booking.qrTokenHash)))
    return res.status(401).json({ message: 'QR code is invalid or has been revoked.' });
  if (booking.status !== 'confirmed') return res.status(409).json({ message: `Booking cannot be checked in (status: ${booking.status}).` });
  const today = new Date().toISOString().slice(0, 10);
  if (booking.date !== today) return res.status(400).json({ message: 'This QR code is only valid on the reservation date.' });
  booking.status = 'checked_in';
  booking.checkedInAt = new Date();
  booking.qrTokenHash = undefined; // one-time QR use
  await booking.save();
  res.json({ message: 'Check-in successful.', booking });
});

export const allBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find().populate('user', 'name email').populate('space', 'name floor').sort({ date: -1, startTime: 1 });
  res.json({ count: bookings.length, bookings });
});
