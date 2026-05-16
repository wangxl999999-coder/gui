const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken: authMiddleware } = require('../middleware/auth');

const LEVEL_TITLES = [
  { min: 0, title: '幽灵', icon: '👻' },
  { min: 100, title: '游魂', icon: '💀' },
  { min: 300, title: '恶鬼', icon: '👹' },
  { min: 600, title: '妖道', icon: '🧙' },
  { min: 1000, title: '判官', icon: '⚖️' },
  { min: 2000, title: '阎罗', icon: '👑' },
  { min: 5000, title: '地藏', icon: '🙏' }
];

function getUserTitle(points) {
  let title = LEVEL_TITLES[0];
  for (const level of LEVEL_TITLES) {
    if (points >= level.min) {
      title = level;
    }
  }
  return title;
}

function addPoints(userId, points, reason) {
  db.run(
    "UPDATE users SET points = points + ? WHERE id = ?",
    [points, userId],
    (err) => {
      if (!err) {
        db.get("SELECT points FROM users WHERE id = ?", [userId], (err, user) => {
          if (user) {
            const title = getUserTitle(user.points);
            db.run("UPDATE users SET level = ? WHERE id = ?", [title.title, userId]);
          }
        });
        db.run(
          "INSERT INTO point_transactions (user_id, points, reason) VALUES (?, ?, ?)",
          [userId, points, reason]
        );
      }
    }
  );
}

router.get('/sections', (req, res) => {
  db.all(
    `SELECT fs.*, 
     (SELECT COUNT(*) FROM forum_posts WHERE section_id = fs.id) as post_count
     FROM forum_sections fs ORDER BY sort_order ASC`,
    [],
    (err, sections) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(sections);
    }
  );
});

router.get('/sections/:sectionId/posts', (req, res) => {
  const { sectionId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  db.all(
    `SELECT fp.*, u.avatar, u.level as user_level
     FROM forum_posts fp 
     LEFT JOIN users u ON fp.user_id = u.id
     WHERE fp.section_id = ? 
     ORDER BY fp.is_pinned DESC, fp.created_at DESC
     LIMIT ? OFFSET ?`,
    [sectionId, limit, offset],
    (err, posts) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      db.get(
        "SELECT COUNT(*) as total FROM forum_posts WHERE section_id = ?",
        [sectionId],
        (err, result) => {
          res.json({ posts, total: result.total, page, limit });
        }
      );
    }
  );
});

router.post('/sections/:sectionId/posts', authMiddleware, (req, res) => {
  const { sectionId } = req.params;
  const { title, content } = req.body;
  const userId = req.user.id;

  if (!title || !content) {
    return res.status(400).json({ error: '标题和内容不能为空' });
  }

  db.get("SELECT username FROM users WHERE id = ?", [userId], (err, user) => {
    if (err || !user) {
      return res.status(500).json({ error: '用户不存在' });
    }

    db.run(
      `INSERT INTO forum_posts (section_id, user_id, username, title, content)
       VALUES (?, ?, ?, ?, ?)`,
      [sectionId, userId, user.username, title, content],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        addPoints(userId, 20, '发布论坛帖子');
        res.json({ id: this.lastID, message: '帖子发布成功，获得20积分' });
      }
    );
  });
});

router.get('/posts/:postId', (req, res) => {
  const { postId } = req.params;
  
  db.run("UPDATE forum_posts SET views = views + 1 WHERE id = ?", [postId]);

  db.get(
    `SELECT fp.*, u.avatar, u.level as user_level, fs.name as section_name
     FROM forum_posts fp
     LEFT JOIN users u ON fp.user_id = u.id
     LEFT JOIN forum_sections fs ON fp.section_id = fs.id
     WHERE fp.id = ?`,
    [postId],
    (err, post) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!post) {
        return res.status(404).json({ error: '帖子不存在' });
      }
      res.json(post);
    }
  );
});

router.get('/posts/:postId/replies', (req, res) => {
  const { postId } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  db.all(
    `SELECT fr.*, u.avatar, u.level as user_level
     FROM forum_replies fr
     LEFT JOIN users u ON fr.user_id = u.id
     WHERE fr.post_id = ?
     ORDER BY fr.created_at ASC
     LIMIT ? OFFSET ?`,
    [postId, limit, offset],
    (err, replies) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      db.get(
        "SELECT COUNT(*) as total FROM forum_replies WHERE post_id = ?",
        [postId],
        (err, result) => {
          res.json({ replies, total: result.total, page, limit });
        }
      );
    }
  );
});

router.post('/posts/:postId/replies', authMiddleware, (req, res) => {
  const { postId } = req.params;
  const { content } = req.body;
  const userId = req.user.id;

  if (!content) {
    return res.status(400).json({ error: '回复内容不能为空' });
  }

  db.get("SELECT username FROM users WHERE id = ?", [userId], (err, user) => {
    if (err || !user) {
      return res.status(500).json({ error: '用户不存在' });
    }

    db.run(
      `INSERT INTO forum_replies (post_id, user_id, username, content)
       VALUES (?, ?, ?, ?)`,
      [postId, userId, user.username, content],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        db.run("UPDATE forum_posts SET replies_count = replies_count + 1 WHERE id = ?", [postId]);
        addPoints(userId, 5, '论坛回复');
        res.json({ id: this.lastID, message: '回复成功，获得5积分' });
      }
    );
  });
});

router.post('/posts/:postId/like', authMiddleware, (req, res) => {
  const { postId } = req.params;
  db.run("UPDATE forum_posts SET likes = likes + 1 WHERE id = ?", [postId], (err) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: '点赞成功' });
  });
});

module.exports = router;
