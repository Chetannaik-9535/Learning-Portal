const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  res.json({ videos: db.videos.all() });
});

router.get('/:id', (req, res) => {
  const video = db.videos.findById(req.params.id);
  if (!video) return res.status(404).json({ error: 'Video not found.' });
  res.json({ video });
});

module.exports = router;
