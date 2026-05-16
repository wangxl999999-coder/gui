const express = require('express');
const db = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/users', authenticateToken, requireAdmin, (req, res) => {
  db.all('SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC', (err, users) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(users);
  });
});

router.delete('/users/:id', authenticateToken, requireAdmin, (req, res) => {
  db.run('DELETE FROM users WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true });
  });
});

router.put('/users/:id/role', authenticateToken, requireAdmin, (req, res) => {
  const { role } = req.body;
  db.run('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true });
  });
});

router.get('/submissions', authenticateToken, requireAdmin, (req, res) => {
  const { status } = req.query;
  let query = `
    SELECT s.*, u.username 
    FROM submissions s 
    JOIN users u ON s.user_id = u.id
  `;
  const params = [];

  if (status) {
    query += ' WHERE s.status = ?';
    params.push(status);
  }

  query += ' ORDER BY s.submitted_at DESC';

  db.all(query, params, (err, submissions) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(submissions);
  });
});

router.put('/submissions/:id/review', authenticateToken, requireAdmin, (req, res) => {
  const { status, adminNotes } = req.body;
  const submissionId = req.params.id;

  db.get('SELECT * FROM submissions WHERE id = ?', [submissionId], (err, submission) => {
    if (err || !submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    db.run(
      'UPDATE submissions SET status = ?, admin_notes = ?, reviewed_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, adminNotes, submissionId],
      (err) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        if (status === 'approved') {
          db.run(
            `INSERT INTO stories (title, content, type, scene, length, author_id, author_name, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, "published")`,
            [submission.title, submission.content, submission.type, submission.scene, submission.length, submission.user_id, 'User Submission'],
            (err) => {
              if (err) {
                return res.status(500).json({ error: err.message });
              }
              res.json({ success: true });
            }
          );
        } else {
          res.json({ success: true });
        }
      }
    );
  });
});

router.get('/stories', authenticateToken, requireAdmin, (req, res) => {
  const { page = 1, limit = 100 } = req.query;
  const offset = (page - 1) * limit;

  db.all(
    'SELECT * FROM stories ORDER BY created_at DESC LIMIT ? OFFSET ?',
    [parseInt(limit), parseInt(offset)],
    (err, stories) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      db.get('SELECT COUNT(*) as total FROM stories', (err, result) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        
        res.json({
          stories,
          total: result.total,
          page: parseInt(page),
          pages: Math.ceil(result.total / limit)
        });
      });
    }
  );
});

router.post('/stories', authenticateToken, requireAdmin, (req, res) => {
  const { title, content, type, scene, length, authorName, audioUrl, coverImage, status } = req.body;

  db.run(
    `INSERT INTO stories (title, content, type, scene, length, author_name, audio_url, cover_image, status) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, content, type, scene, length, authorName, audioUrl, coverImage, status || 'published'],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, storyId: this.lastID });
    }
  );
});

router.put('/stories/:id', authenticateToken, requireAdmin, (req, res) => {
  const { title, content, type, scene, length, authorName, audioUrl, coverImage, status } = req.body;

  db.run(
    `UPDATE stories 
     SET title = ?, content = ?, type = ?, scene = ?, length = ?, author_name = ?, audio_url = ?, cover_image = ?, status = ?
     WHERE id = ?`,
    [title, content, type, scene, length, authorName, audioUrl, coverImage, status, req.params.id],
    (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true });
    }
  );
});

router.delete('/stories/:id', authenticateToken, requireAdmin, (req, res) => {
  db.run('DELETE FROM stories WHERE id = ?', [req.params.id], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ success: true });
  });
});

module.exports = router;
