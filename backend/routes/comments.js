const express = require('express');
const db = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/story/:storyId', (req, res) => {
  const { storyId } = req.params;
  db.all(
    'SELECT * FROM comments WHERE story_id = ? ORDER BY created_at DESC',
    [storyId],
    (err, comments) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(comments);
    }
  );
});

router.post('/', authenticateToken, (req, res) => {
  const { storyId, content } = req.body;
  const userId = req.user.id;
  const username = req.user.username;

  if (!storyId || !content) {
    return res.status(400).json({ error: 'Story ID and content are required' });
  }

  db.run(
    'INSERT INTO comments (story_id, user_id, username, content) VALUES (?, ?, ?, ?)',
    [storyId, userId, username, content],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      db.run('UPDATE users SET points = points + 3 WHERE id = ?', [userId]);
      db.run('INSERT INTO point_transactions (user_id, points, reason) VALUES (?, ?, ?)', [userId, 3, '发表评论']);
      
      res.json({
        id: this.lastID,
        story_id: storyId,
        user_id: userId,
        username,
        content,
        likes: 0,
        created_at: new Date().toISOString(),
        message: '评论成功，获得3积分'
      });
    }
  );
});

router.post('/:id/like', authenticateToken, (req, res) => {
  db.run('UPDATE comments SET likes = likes + 1 WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true });
  });
});

router.delete('/:id', authenticateToken, (req, res) => {
  db.get('SELECT * FROM comments WHERE id = ?', [req.params.id], (err, comment) => {
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    if (comment.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }
    db.run('DELETE FROM comments WHERE id = ?', [req.params.id], (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true });
    });
  });
});

module.exports = router;
