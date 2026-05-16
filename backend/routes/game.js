const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken: authMiddleware } = require('../middleware/auth');

const COURAGE_LEVELS = [
  { id: 'apprentice', name: '胆小鬼', threshold: 0, icon: '🐣' },
  { id: 'beginner', name: '新鬼', threshold: 100, icon: '👶' },
  { id: 'intermediate', name: '孤魂', threshold: 300, icon: '👻' },
  { id: 'advanced', name: '厉鬼', threshold: 600, icon: '👹' },
  { id: 'expert', name: '鬼王', threshold: 1000, icon: '👑' },
  { id: 'master', name: '阎罗', threshold: 2000, icon: '💀' }
];

const QUESTIONS = [
  {
    id: 1,
    question: '你敢一个人在深夜看恐怖电影吗？',
    options: [
      { text: '完全不敢', score: 0 },
      { text: '需要开灯', score: 20 },
      { text: '可以关灯看', score: 50 },
      { text: '毫无压力', score: 100 }
    ]
  },
  {
    id: 2,
    question: '你敢一个人在墓地过夜吗？',
    options: [
      { text: '绝对不行', score: 0 },
      { text: '白天可以', score: 20 },
      { text: '天黑前离开', score: 50 },
      { text: '可以过夜', score: 100 }
    ]
  },
  {
    id: 3,
    question: '听到奇怪的声音，你会？',
    options: [
      { text: '吓得发抖', score: 0 },
      { text: '叫人陪我', score: 20 },
      { text: '小心查看', score: 50 },
      { text: '主动探究', score: 100 }
    ]
  },
  {
    id: 4,
    question: '玩笔仙/碟仙这类游戏？',
    options: [
      { text: '绝对不碰', score: 0 },
      { text: '别人玩我看着', score: 20 },
      { text: '人多的时候敢玩', score: 50 },
      { text: '经常玩', score: 100 }
    ]
  },
  {
    id: 5,
    question: '如果看到鬼，你会？',
    options: [
      { text: '直接吓晕', score: 0 },
      { text: '尖叫逃跑', score: 20 },
      { text: '装没看见', score: 50 },
      { text: '上去打招呼', score: 100 }
    ]
  },
  {
    id: 6,
    question: '你敢去传说中的凶宅探险吗？',
    options: [
      { text: '绝不', score: 0 },
      { text: '白天可以', score: 20 },
      { text: '有人陪就去', score: 50 },
      { text: '单独也敢去', score: 100 }
    ]
  },
  {
    id: 7,
    question: '午夜12点照镜子？',
    options: [
      { text: '不敢', score: 0 },
      { text: '快速照一下', score: 20 },
      { text: '正常洗漱', score: 50 },
      { text: '特意欣赏', score: 100 }
    ]
  },
  {
    id: 8,
    question: '做了噩梦之后？',
    options: [
      { text: '不敢睡觉了', score: 0 },
      { text: '开灯睡', score: 20 },
      { text: '继续睡', score: 50 },
      { text: '回味梦境', score: 100 }
    ]
  }
];

router.get('/questions', (req, res) => {
  res.json(QUESTIONS);
});

router.get('/levels', (req, res) => {
  res.json(COURAGE_LEVELS);
});

router.post('/submit', authMiddleware, (req, res) => {
  const { answers, duration } = req.body;
  const userId = req.user.id;

  if (!answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: '无效的答案' });
  }

  let totalScore = 0;
  answers.forEach(answer => {
    const question = QUESTIONS.find(q => q.id === answer.questionId);
    if (question) {
      const option = question.options[answer.optionIndex];
      if (option) {
        totalScore += option.score;
      }
    }
  });

  let levelReached = COURAGE_LEVELS[0];
  for (const level of COURAGE_LEVELS) {
    if (totalScore >= level.threshold) {
      levelReached = level;
    }
  }

  db.run(
    `INSERT INTO courage_test_records 
     (user_id, score, level_reached, duration_seconds)
     VALUES (?, ?, ?, ?)`,
    [userId, totalScore, levelReached.name, duration],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      const pointsEarned = Math.floor(totalScore / 10);
      if (pointsEarned > 0) {
        db.run(
          "UPDATE users SET points = points + ? WHERE id = ?",
          [pointsEarned, userId]
        );
        db.run(
          "INSERT INTO point_transactions (user_id, points, reason) VALUES (?, ?, ?)",
          [userId, pointsEarned, '胆量测试奖励']
        );
      }

      res.json({
        recordId: this.lastID,
        score: totalScore,
        level: levelReached,
        points: pointsEarned,
        message: `测试完成！获得${pointsEarned}积分`
      });
    }
  );
});

router.get('/records', authMiddleware, (req, res) => {
  db.all(
    `SELECT * FROM courage_test_records 
     WHERE user_id = ? 
     ORDER BY created_at DESC 
     LIMIT 10`,
    [req.user.id],
    (err, records) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(records);
    }
  );
});

router.get('/ranking', (req, res) => {
  db.all(
    `SELECT u.id, u.username, u.avatar, MAX(ctr.score) as max_score
     FROM courage_test_records ctr
     LEFT JOIN users u ON ctr.user_id = u.id
     GROUP BY ctr.user_id
     ORDER BY max_score DESC
     LIMIT 20`,
    [],
    (err, rankings) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rankings);
    }
  );
});

module.exports = router;
