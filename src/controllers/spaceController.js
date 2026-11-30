import Space from '../models/Space.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listSpaces = asyncHandler(async (req, res) => {
  const filter = { active: true };
  if (req.query.kind) filter.kind = req.query.kind;
  if (req.query.search) filter.$or = [
    { name: { $regex: req.query.search, $options: 'i' } },
    { kind: { $regex: req.query.search, $options: 'i' } },
    { floor: { $regex: req.query.search, $options: 'i' } }
  ];
  const spaces = await Space.find(filter).sort({ name: 1 });
  res.json({ count: spaces.length, spaces });
});

export const createSpace = asyncHandler(async (req, res) => {
  const space = await Space.create(req.body);
  res.status(201).json({ message: 'Space created.', space });
});

export const updateSpace = asyncHandler(async (req, res) => {
  const space = await Space.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!space) return res.status(404).json({ message: 'Space not found.' });
  res.json({ message: 'Space updated.', space });
});
