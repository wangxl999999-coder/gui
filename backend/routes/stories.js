const express = require('express');
const db = require('../database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const { type, scene, length, page = 1, limit = 10, sort = 'new' } = req.query;
  const offset = (page - 1) * limit;

  let query = 'SELECT * FROM stories WHERE status = "published"';
  let countQuery = 'SELECT COUNT(*) as total FROM stories WHERE status = "published"';
  const params = [];

  if (type) {
    query += ' AND type = ?';
    countQuery += ' AND type = ?';
    params.push(type);
  }
  if (scene) {
    query += ' AND scene = ?';
    countQuery += ' AND scene = ?';
    params.push(scene);
  }
  if (length) {
    query += ' AND length = ?';
    countQuery += ' AND length = ?';
    params.push(length);
  }

  if (sort === 'popular') {
    query += ' ORDER BY views DESC';
  } else if (sort === 'rating') {
    query += ' ORDER BY avg_rating DESC';
  } else {
    query += ' ORDER BY created_at DESC';
  }

  query += ' LIMIT ? OFFSET ?';
  const queryParams = [...params, parseInt(limit), parseInt(offset)];

  db.all(query, queryParams, (err, stories) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    db.get(countQuery, params, (err, result) => {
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
  });
});

router.get('/hot', (req, res) => {
  db.all(
    `SELECT * FROM stories 
     WHERE status = "published" 
     ORDER BY (views + likes * 10 + avg_rating * 100) DESC 
     LIMIT 10`,
    (err, stories) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(stories);
    }
  );
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  const token = req.headers.authorization?.split(' ')[1];

  db.get('SELECT * FROM stories WHERE id = ? AND status = "published"', [id], (err, story) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!story) {
      return res.status(404).json({ error: 'Story not found' });
    }

    db.run('UPDATE stories SET views = views + 1 WHERE id = ?', [id]);

    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const user = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        const userId = user.id;
        
        db.get('SELECT id FROM bookmarks WHERE user_id = ? AND story_id = ?', [userId, id], (err, bookmark) => {
          if (!bookmark) {
            db.run('UPDATE users SET points = points + 2 WHERE id = ?', [userId]);
            db.run('INSERT INTO point_transactions (user_id, points, reason) VALUES (?, ?, ?)', [userId, 2, '阅读故事']);
          }
        });
      } catch (e) {
      }
    }

    res.json(story);
  });
});

router.post('/:id/like', authenticateToken, (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  db.get('SELECT * FROM story_likes WHERE story_id = ? AND user_id = ?', [id, userId], (err, like) => {
    if (like) {
      db.run('DELETE FROM story_likes WHERE story_id = ? AND user_id = ?', [id, userId], (err) => {
        db.run('UPDATE stories SET likes = likes - 1 WHERE id = ?', [id]);
        res.json({ liked: false });
      });
    } else {
      db.run('INSERT INTO story_likes (story_id, user_id) VALUES (?, ?)', [id, userId], (err) => {
        db.run('UPDATE stories SET likes = likes + 1 WHERE id = ?', [id]);
        res.json({ liked: true });
      });
    }
  });
});

router.post('/:id/rate', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { rating } = req.body;
  const userId = req.user.id;

  if (rating < 1 || rating > 10) {
    return res.status(400).json({ error: 'Rating must be between 1 and 10' });
  }

  db.get('SELECT * FROM ratings WHERE story_id = ? AND user_id = ?', [id, userId], (err, existing) => {
    if (existing) {
      db.run('UPDATE ratings SET rating = ? WHERE id = ?', [rating, existing.id], (err) => {
        updateStoryRating(id, res);
      });
    } else {
      db.run('INSERT INTO ratings (story_id, user_id, rating) VALUES (?, ?, ?)', [id, userId, rating], (err) => {
        db.run('UPDATE stories SET rating_count = rating_count + 1 WHERE id = ?', [id], () => {
          updateStoryRating(id, res);
        });
      });
    }
  });
});

function updateStoryRating(storyId, res) {
  db.get('SELECT AVG(rating) as avg FROM ratings WHERE story_id = ?', [storyId], (err, result) => {
    db.run('UPDATE stories SET avg_rating = ? WHERE id = ?', [result.avg, storyId], () => {
      res.json({ success: true, avgRating: result.avg });
    });
  });
}

router.post('/submit', authenticateToken, (req, res) => {
  const { title, content, type, scene, length } = req.body;
  const userId = req.user.id;

  if (!title || !content || !type || !scene || !length) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db.run(
    'INSERT INTO submissions (user_id, title, content, type, scene, length) VALUES (?, ?, ?, ?, ?, ?)',
    [userId, title, content, type, scene, length],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, submissionId: this.lastID });
    }
  );
});

module.exports = router;
