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

router.get('/levels', (req, res) => {
  res.json(LEVEL_TITLES);
});

router.get('/me', authMiddleware, (req, res) => {
  db.get(
    "SELECT id, username, points, level FROM users WHERE id = ?",
    [req.user.id],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      const titleInfo = getUserTitle(user.points);
      res.json({ ...user, titleInfo });
    }
  );
});

router.get('/transactions', authMiddleware, (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  db.all(
    `SELECT * FROM point_transactions 
     WHERE user_id = ? 
     ORDER BY created_at DESC 
     LIMIT ? OFFSET ?`,
    [req.user.id, limit, offset],
    (err, transactions) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      db.get(
        "SELECT COUNT(*) as total FROM point_transactions WHERE user_id = ?",
        [req.user.id],
        (err, result) => {
          res.json({ transactions, total: result.total, page, limit });
        }
      );
    }
  );
});

router.get('/ranking', (req, res) => {
  db.all(
    `SELECT id, username, points, level, avatar 
     FROM users 
     ORDER BY points DESC 
     LIMIT 20`,
    [],
    (err, users) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(users);
    }
  );
});

module.exports = router;
