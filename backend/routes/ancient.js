const express = require('express');
const db = require('../database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const { category, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;

  let query = 'SELECT * FROM ancient_stories';
  let countQuery = 'SELECT COUNT(*) as total FROM ancient_stories';
  const params = [];

  if (category) {
    query += ' WHERE category = ?';
    countQuery += ' WHERE category = ?';
    params.push(category);
  }

  query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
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

router.get('/:id', (req, res) => {
  db.get('SELECT * FROM ancient_stories WHERE id = ?', [req.params.id], (err, story) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!story) {
      return res.status(404).json({ error: 'Story not found' });
    }

    db.run('UPDATE ancient_stories SET views = views + 1 WHERE id = ?', [req.params.id]);
    res.json(story);
  });
});

router.post('/', authenticateToken, requireAdmin, (req, res) => {
  const { title, content, source, dynasty, category, audioUrl } = req.body;

  db.run(
    'INSERT INTO ancient_stories (title, content, source, dynasty, category, audio_url) VALUES (?, ?, ?, ?, ?, ?)',
    [title, content, source, dynasty, category, audioUrl],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, storyId: this.lastID });
    }
  );
});

const sampleAncientStories = [
  {
    title: '聊斋志异·聂小倩',
    content: '宁采臣，浙人，性慷爽，廉隅自重。每对人言："生平无二色。"适赴金华，至北郭，解装兰若。寺中殿塔壮丽，然蓬蒿没人，似绝行踪。东西僧舍，双扉虚掩，惟南一小舍，扃键如新。又顾殿东隅，修竹拱把，阶下有巨池，野藕已花。意甚乐其幽杳。会学使案临，城舍价昂，思便留止，遂散步以待僧归。日暮有士人来启南扉，宁趋为礼，且告以意。士人曰："此间无房主，仆亦侨居。能甘荒落，旦暮惠教，幸甚！"宁喜，藉藁代床，支板作几，为久客计。是夜月明高洁，清光似水，二人促膝殿廊，各展姓字。士人自言燕姓，字赤霞。宁疑为赴试者，而听其音声，殊不类浙。诘之，自言秦人，语甚朴诚。既而相对词竭，遂拱别归寝。',
    source: '聊斋志异',
    dynasty: '清代',
    category: '古籍'
  },
  {
    title: '搜神记·干将莫邪',
    content: '楚干将、莫邪为楚王作剑，三年乃成。王怒，欲杀之。剑有雌雄。其妻重身当产。夫语妻曰："吾为王作剑，三年乃成。王怒，往必杀我。汝若生子是男，大，告之曰："出户望南山，松生石上，剑在其背。"于是即将雌剑往见楚王。王大怒，使相之："剑有二，一雄一雌，雌来雄不来。"王怒，即杀之。莫邪子名赤，比后壮，乃问其母曰："吾父所在？"母曰："汝父为楚王作剑，三年乃成。王怒杀之。去时嘱我："语汝子，出户望南山，松生石上，剑在其背。"于是子出户南望，不见有山，但睹堂前松柱下石低之上。即以斧破其背，得剑，日夜思欲报楚王。',
    source: '搜神记',
    dynasty: '东晋',
    category: '古籍'
  },
  {
    title: '民间传说·鬼打墙',
    content: '所谓"鬼打墙"，就是在夜晚或郊外，会在一个圈子里走不出去。这种现象首先是真实存在的。有很多人经历过。那么这种现象是怎么造成的呢，其实生物学已经有了明确的答案。首先做一个实验。把一只野鸭的眼睛蒙上，再把它扔向天空，它就开始飞，但如果是开阔的天空，你会发现，它肯定是飞出的一个圆圈。你不信，可以自己再试一下，把自己的眼睛蒙住，在学校的操场上，凭自己的感觉走直线，最后你发现你走的也是一个大大的圆圈。一言概括，生物运动的本质是圆周运动。如果没有目标，任何生物的本能运动都是圆周。',
    source: '民间传说',
    dynasty: '近现代',
    category: '民间'
  },
  {
    title: '太平广记·宋定伯捉鬼',
    content: '南阳宋定伯，年少时，夜行逢鬼。问之，鬼言："我是鬼。"鬼问："汝复谁？"定伯诳之，言："我亦鬼。"鬼问："欲至何所？"答曰："欲至宛市。"鬼言："我亦欲至宛市。"遂行。数里，鬼言："步行太迟，可共递相担，何如？"定伯曰："大善。"鬼便先担定伯数里。鬼言："卿太重，将非鬼也？"定伯言："我新鬼，故身重耳。"定伯因复担鬼，鬼略无重。如是再三。定伯复言："我新鬼，不知有何所畏忌？"鬼答言："惟不喜人唾。"于是共行。道遇水，定伯令鬼先渡，听之，了然无声音。定伯自渡，漕漼作声。鬼复言："何以有声？"定伯曰："新死，不习渡水故耳，勿怪吾也。"',
    source: '太平广记',
    dynasty: '宋代',
    category: '古籍'
  }
];

db.get('SELECT COUNT(*) as count FROM ancient_stories', (err, row) => {
  if (row.count === 0) {
    sampleAncientStories.forEach(story => {
      db.run(
        'INSERT INTO ancient_stories (title, content, source, dynasty, category) VALUES (?, ?, ?, ?, ?)',
        [story.title, story.content, story.source, story.dynasty, story.category]
      );
    });
  }
});

module.exports = router;
