const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken: authMiddleware } = require('../middleware/auth');

const SOUND_TYPES = [
  { id: 'rain', name: '雨声', icon: '🌧️', url: 'https://assets.mixkit.co/sfx/preview/mixkit-light-rain-ambience-17.mp3' },
  { id: 'wind', name: '风声', icon: '💨', url: 'https://assets.mixkit.co/sfx/preview/mixkit-wind-howling-in-the-forest-1272.mp3' },
  { id: 'footsteps', name: '脚步声', icon: '👣', url: 'https://assets.mixkit.co/sfx/preview/mixkit-creaking-wooden-floor-steps-129.mp3' },
  { id: 'thunder', name: '雷声', icon: '⚡', url: 'https://assets.mixkit.co/sfx/preview/mixkit-thunder-close-rumble-1206.mp3' },
  { id: 'whisper', name: '低语', icon: '🗣️', url: 'https://assets.mixkit.co/sfx/preview/mixkit-ghostly-whispers-of-the-night-1259.mp3' },
  { id: 'crickets', name: '虫鸣', icon: '🦗', url: 'https://assets.mixkit.co/sfx/preview/mixkit-crickets-chirping-at-night-1332.mp3' }
];

router.get('/sounds', (req, res) => {
  res.json(SOUND_TYPES);
});

router.get('/dark-mode', authMiddleware, (req, res) => {
  db.get(
    "SELECT dark_mode FROM users WHERE id = ?",
    [req.user.id],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ enabled: user.dark_mode === 1 });
    }
  );
});

router.post('/dark-mode', authMiddleware, (req, res) => {
  const { enabled } = req.body;
  db.run(
    "UPDATE users SET dark_mode = ? WHERE id = ?",
    [enabled ? 1 : 0, req.user.id],
    (err) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: '夜间模式设置已更新' });
    }
  );
});

router.get('/sound-settings', authMiddleware, (req, res) => {
  db.all(
    "SELECT * FROM user_sound_settings WHERE user_id = ?",
    [req.user.id],
    (err, settings) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(settings);
    }
  );
});

router.post('/sound-settings', authMiddleware, (req, res) => {
  const { sound_type, volume, enabled } = req.body;
  const userId = req.user.id;

  db.get(
    "SELECT id FROM user_sound_settings WHERE user_id = ? AND sound_type = ?",
    [userId, sound_type],
    (err, existing) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (existing) {
        db.run(
          "UPDATE user_sound_settings SET volume = ?, enabled = ? WHERE id = ?",
          [volume, enabled ? 1 : 0, existing.id],
          (err) => {
            if (err) {
              return res.status(500).json({ error: err.message });
            }
            res.json({ message: '音效设置已更新' });
          }
        );
      } else {
        db.run(
          "INSERT INTO user_sound_settings (user_id, sound_type, volume, enabled) VALUES (?, ?, ?, ?)",
          [userId, sound_type, volume, enabled ? 1 : 0],
          (err) => {
            if (err) {
              return res.status(500).json({ error: err.message });
            }
            res.json({ message: '音效设置已保存' });
          }
        );
      }
    }
  );
});

router.get('/recommendations', authMiddleware, (req, res) => {
  const userId = req.user.id;
  const limit = parseInt(req.query.limit) || 5;

  db.all(
    `SELECT s.*, 
     (SELECT GROUP_CONCAT(f2.story_id) FROM favorites f2 WHERE f2.user_id = f.user_id) as user_favorites
     FROM favorites f
     LEFT JOIN stories s ON f.story_id = s.id
     WHERE f.user_id = ? AND s.status = 'approved'
     ORDER BY f.created_at DESC
     LIMIT 10`,
    [userId],
    (err, userFavorites) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (userFavorites.length === 0) {
        db.all(
          `SELECT * FROM stories 
           WHERE status = 'approved' 
           ORDER BY views DESC 
           LIMIT ?`,
          [limit],
          (err, stories) => {
            if (err) {
              return res.status(500).json({ error: err.message });
            }
            res.json(stories);
          }
        );
      } else {
        const types = [...new Set(userFavorites.map(s => s.type).filter(Boolean))];
        const scenes = [...new Set(userFavorites.map(s => s.scene).filter(Boolean))];
        
        let query = `SELECT * FROM stories WHERE status = 'approved' AND id NOT IN (
          SELECT story_id FROM favorites WHERE user_id = ?
        )`;
        let params = [userId];

        if (types.length > 0) {
          query += ` AND type IN (${types.map(() => '?').join(',')})`;
          params.push(...types);
        }
        if (scenes.length > 0) {
          query += ` AND scene IN (${scenes.map(() => '?').join(',')})`;
          params.push(...scenes);
        }

        query += ` ORDER BY views DESC LIMIT ?`;
        params.push(limit);

        db.all(query, params, (err, stories) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json(stories);
        });
      }
    }
  );
});

module.exports = router;
