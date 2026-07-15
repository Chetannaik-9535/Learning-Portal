const express = require('express');
const cors = require('cors');
const seed = require('./src/seed');

const authRoutes = require('./src/routes/auth');
const videoRoutes = require('./src/routes/videos');
const bookmarkRoutes = require('./src/routes/bookmarks');
const progressRoutes = require('./src/routes/progress');

seed();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/progress', progressRoutes);

app.use((req, res) => res.status(404).json({ error: 'Not found.' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Learning Portal API running on http://localhost:${PORT}`);
});
