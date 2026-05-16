const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken: authMiddleware } = require('../middleware/auth');

router.get('/', (req, res) => {
  const { lat, lng, radius = 50 } = req.query;
  
  let query = `SELECT pl.*, u.avatar 
                FROM paranormal_locations pl 
                LEFT JOIN users u ON pl.user_id = u.id 
                ORDER BY pl.created_at DESC`;
  let params = [];

  if (lat && lng) {
    query = `SELECT pl.*, u.avatar,
             (6371 * acos(cos(radians(?)) * cos(radians(latitude)) * 
             cos(radians(longitude) - radians(?)) + sin(radians(?)) * 
             sin(radians(latitude)))) AS distance
             FROM paranormal_locations pl
             LEFT JOIN users u ON pl.user_id = u.id
             HAVING distance < ?
             ORDER BY distance ASC`;
    params = [parseFloat(lat), parseFloat(lng), parseFloat(lat), parseInt(radius)];
  }

  db.all(query, params, (err, locations) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(locations);
  });
});

router.get('/:id', (req, res) => {
  db.get(
    `SELECT pl.*, u.avatar, u.level as user_level
     FROM paranormal_locations pl
     LEFT JOIN users u ON pl.user_id = u.id
     WHERE pl.id = ?`,
    [req.params.id],
    (err, location) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!location) {
        return res.status(404).json({ error: '位置不存在' });
      }
      res.json(location);
    }
  );
});

router.post('/', authMiddleware, (req, res) => {
  const { title, description, latitude, longitude, address, event_type } = req.body;
  const userId = req.user.id;

  if (!title || !description || !latitude || !longitude || !event_type) {
    return res.status(400).json({ error: '请填写所有必填字段' });
  }

  db.get("SELECT username FROM users WHERE id = ?", [userId], (err, user) => {
    if (err || !user) {
      return res.status(500).json({ error: '用户不存在' });
    }

    db.run(
      `INSERT INTO paranormal_locations 
       (user_id, username, title, description, latitude, longitude, address, event_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, user.username, title, description, latitude, longitude, address, event_type],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        db.run(
          "UPDATE users SET points = points + 30 WHERE id = ?",
          [userId]
        );
        db.run(
          "INSERT INTO point_transactions (user_id, points, reason) VALUES (?, ?, ?)",
          [userId, 30, '标记灵异事件位置']
        );
        res.json({ id: this.lastID, message: '位置标记成功，获得30积分' });
      }
    );
  });
});

router.post('/:id/like', authMiddleware, (req, res) => {
  db.run(
    "UPDATE paranormal_locations SET likes = likes + 1 WHERE id = ?",
    [req.params.id],
    (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: '点赞成功' });
    }
  );
});

const EVENT_TYPES = [
  { value: 'haunted_house', label: '凶宅', icon: '🏚️' },
  { value: 'cemetery', label: '墓地', icon: '🪦' },
  { value: 'forest', label: '诡异森林', icon: '🌲' },
  { value: 'hospital', label: '废弃医院', icon: '🏥' },
  { value: 'school', label: '灵异校园', icon: '🏫' },
  { value: 'road', label: '死亡公路', icon: '🛣️' },
  { value: 'other', label: '其他', icon: '❓' }
];

router.get('/types/list', (req, res) => {
  res.json(EVENT_TYPES);
});

module.exports = router;
