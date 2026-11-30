import 'dotenv/config';
import mongoose from 'mongoose';
import Space from '../src/models/Space.js';

const spaces = [
  { name: 'The Reading Room', kind: 'QUIET ZONE', seats: 24, floor: 'Level 02', hours: '08:00 — 21:00', image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=85', tag: 'THE QUIET ONE', desc: 'A light-filled sanctuary for deep work, long reads and uninterrupted thought.' },
  { name: 'Studio North', kind: 'COLLABORATION', seats: 8, floor: 'Level 03', hours: '09:00 — 19:00', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85', tag: 'IDEAS LIVE HERE', desc: 'A flexible project studio made for shared thinking and ambitious group work.' },
  { name: 'Focus Booths', kind: 'INDIVIDUAL', seats: 1, floor: 'Level 01', hours: '08:00 — 22:00', image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=85', tag: 'ZERO DISTRACTION', desc: 'A private pocket of calm for the work that needs all of your attention.' },
  { name: 'The Commons', kind: 'OPEN STUDY', seats: 16, floor: 'Ground Floor', hours: '08:00 — 20:00', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=85', tag: 'OPEN & EASY', desc: 'A relaxed shared space for casual study, quick catch-ups and fresh perspectives.' }
];
try {
  await mongoose.connect(process.env.MONGODB_URI);
  for (const space of spaces) await Space.updateOne({ name: space.name }, { $set: space }, { upsert: true });
  console.log(`Seeded ${spaces.length} DeskMate spaces.`);
} finally { await mongoose.disconnect(); }
