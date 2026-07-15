const express = require('express');
const db = require('../db');

const router = express.Router();

// Login with email and password: a student enters name, email, and password,
// we find or create a matching user record and hand back an id used to scope
// bookmarks/progress to that student.
router.post('/login', (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const password = (req.body.password || '').trim();
  
  if (!name) {
    return res.status(400).json({ error: 'Name is required.' });
  }
  if (!email) {
    return res.status(400).json({ error: 'Email is required.' });
  }
  if (!password) {
    return res.status(400).json({ error: 'Password is required.' });
  }
  
  const key = email.toLowerCase();
  let user = db.users.findOne((u) => u.email && u.email.toLowerCase() === key);
  if (!user) {
    user = db.users.insert({ name, email, password });
  } else {
    // Verify password
    if (user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
  }
  res.json({ user });
});

module.exports = router;
