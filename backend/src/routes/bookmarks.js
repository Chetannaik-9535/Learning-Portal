const express = require('express');
const db = require('../db');

const router = express.Router();

function isValidTimestamp(t) {
  return typeof t === 'number' && isFinite(t) && t >= 0;
}

// GET /api/bookmarks?userId=&videoId=  — list, filterable
router.get('/', (req, res) => {
  const { userId, videoId } = req.query;
  let results = db.bookmarks.all();
  if (userId) results = results.filter((b) => b.userId === userId);
  if (videoId) results = results.filter((b) => b.videoId === videoId);
  results = results.slice().sort((a, b) => a.timestamp - b.timestamp);
  res.json({ bookmarks: results });
});

// POST /api/bookmarks  { userId, videoId, timestamp, name? }
router.post('/', (req, res) => {
  const { userId, videoId, timestamp, name } = req.body;
  if (!userId || !videoId) {
    return res.status(400).json({ error: 'userId and videoId are required.' });
  }
  if (!isValidTimestamp(timestamp)) {
    return res.status(400).json({ error: 'timestamp must be a non-negative number of seconds.' });
  }
  const video = db.videos.findById(videoId);
  if (!video) return res.status(404).json({ error: 'Video not found.' });

  const bookmark = db.bookmarks.insert({
    userId,
    videoId,
    timestamp,
    name: (name || '').trim(),
  });
  res.status(201).json({ bookmark });
});

// PUT /api/bookmarks/:id  { name?, timestamp? }
router.put('/:id', (req, res) => {
  const existing = db.bookmarks.findById(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Bookmark not found.' });

  const patch = {};
  if (typeof req.body.name === 'string') patch.name = req.body.name.trim();
  if (req.body.timestamp !== undefined) {
    if (!isValidTimestamp(req.body.timestamp)) {
      return res.status(400).json({ error: 'timestamp must be a non-negative number of seconds.' });
    }
    patch.timestamp = req.body.timestamp;
  }
  const updated = db.bookmarks.updateById(req.params.id, patch);
  res.json({ bookmark: updated });
});

// DELETE /api/bookmarks/:id
router.delete('/:id', (req, res) => {
  const ok = db.bookmarks.removeById(req.params.id);
  if (!ok) return res.status(404).json({ error: 'Bookmark not found.' });
  res.status(204).end();
});

module.exports = router;
