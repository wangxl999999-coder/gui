const express = require('express');
const db = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/profile', authenticateToken, (req, res) => {
  db.get('SELECT id, username, email, avatar, role, created_at FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(user);
  });
});

router.get('/bookmarks', authenticateToken, (req, res) => {
  db.all(
    `SELECT b.*, s.title, s.cover_image 
     FROM bookmarks b 
     JOIN stories s ON b.story_id = s.id 
     WHERE b.user_id = ? 
     ORDER BY b.last_read_at DESC`,
    [req.user.id],
    (err, bookmarks) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(bookmarks);
    }
  );
});

router.post('/bookmarks', authenticateToken, (req, res) => {
  const { storyId, scrollPosition } = req.body;
  const userId = req.user.id;

  db.run(
    `INSERT OR REPLACE INTO bookmarks (user_id, story_id, scroll_position, last_read_at) 
     VALUES (?, ?, ?, CURRENT_TIMESTAMP)`,
    [userId, storyId, scrollPosition || 0],
    (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true });
    }
  );
});

router.get('/bookmarks/:storyId', authenticateToken, (req, res) => {
  db.get(
    'SELECT * FROM bookmarks WHERE user_id = ? AND story_id = ?',
    [req.user.id, req.params.storyId],
    (err, bookmark) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(bookmark || null);
    }
  );
});

router.get('/favorites', authenticateToken, (req, res) => {
  db.all(
    `SELECT f.*, s.title, s.cover_image, s.author_name 
     FROM favorites f 
     JOIN stories s ON f.story_id = s.id 
     WHERE f.user_id = ? 
     ORDER BY f.created_at DESC`,
    [req.user.id],
    (err, favorites) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(favorites);
    }
  );
});

router.post('/favorites', authenticateToken, (req, res) => {
  const { storyId } = req.body;
  const userId = req.user.id;

  db.get('SELECT * FROM favorites WHERE user_id = ? AND story_id = ?', [userId, storyId], (err, fav) => {
    if (fav) {
      db.run('DELETE FROM favorites WHERE user_id = ? AND story_id = ?', [userId, storyId]);
      res.json({ favorited: false });
    } else {
      db.run('INSERT INTO favorites (user_id, story_id) VALUES (?, ?)', [userId, storyId]);
      res.json({ favorited: true });
    }
  });
});

router.get('/submissions', authenticateToken, (req, res) => {
  db.all(
    'SELECT * FROM submissions WHERE user_id = ? ORDER BY submitted_at DESC',
    [req.user.id],
    (err, submissions) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(submissions);
    }
  );
});

module.exports = router;
