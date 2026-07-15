const express = require('express');
const db = require('../db');

const router = express.Router();

// GET /api/progress?userId=  — all progress rows for a user, most recent first
router.get('/', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'userId is required.' });
  const results = db.progress
    .find((p) => p.userId === userId)
    .slice()
    .sort((a, b) => new Date(b.lastWatchedAt) - new Date(a.lastWatchedAt));
  res.json({ progress: results });
});

// POST /api/progress  { userId, videoId, currentTime, duration }
// Upserts — one row per (userId, videoId).
router.post('/', (req, res) => {
  const { userId, videoId, currentTime, duration } = req.body;
  if (!userId || !videoId || typeof currentTime !== 'number') {
    return res.status(400).json({ error: 'userId, videoId and currentTime are required.' });
  }
  const completed = duration ? currentTime >= duration - 2 : false;
  const record = db.progress.upsert(
    (p) => p.userId === userId && p.videoId === videoId,
    { userId, videoId, currentTime, duration: duration || null, completed, lastWatchedAt: new Date().toISOString() }
  );
  res.json({ progress: record });
});

module.exports = router;
