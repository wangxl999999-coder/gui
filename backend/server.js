const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const db = require('./database');

const authRoutes = require('./routes/auth');
const storyRoutes = require('./routes/stories');
const userRoutes = require('./routes/users');
const adminRoutes = require('./routes/admin');
const commentRoutes = require('./routes/comments');
const ancientRoutes = require('./routes/ancient');
const forumRoutes = require('./routes/forum');
const pointsRoutes = require('./routes/points');
const locationsRoutes = require('./routes/locations');
const gameRoutes = require('./routes/game');
const settingsRoutes = require('./routes/settings');

app.use('/api/auth', authRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/ancient', ancientRoutes);
app.use('/api/forum', forumRoutes);
app.use('/api/points', pointsRoutes);
app.use('/api/locations', locationsRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/settings', settingsRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Ghost Story API is running' });
});

app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="zh-CN">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>鬼故事网站 - 后端API</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
        }
        .container {
          text-align: center;
          padding: 40px;
          max-width: 600px;
        }
        .ghost { font-size: 80px; margin-bottom: 20px; animation: float 3s ease-in-out infinite; }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-20px); } }
        h1 { font-size: 36px; margin-bottom: 10px; color: #dc2626; text-shadow: 0 0 20px rgba(220, 38, 38, 0.5); }
        .subtitle { color: #9ca3af; margin-bottom: 30px; font-size: 18px; }
        .status { display: inline-block; padding: 10px 20px; background: #22c55e; border-radius: 25px; margin-bottom: 30px; }
        .api-list { text-align: left; background: rgba(255,255,255,0.05); border-radius: 12px; padding: 24px; }
        .api-list h2 { font-size: 20px; margin-bottom: 16px; color: #f3f4f6; }
        .api-item { padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.1); }
        .api-item:last-child { border-bottom: none; }
        .api-method { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: bold; margin-right: 12px; }
        .get { background: #22c55e; }
        .post { background: #3b82f6; }
        .put { background: #f59e0b; }
        .delete { background: #ef4444; }
        .api-path { color: #d1d5db; }
        .footer { margin-top: 30px; color: #6b7280; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="ghost">👻</div>
        <h1>鬼故事网站 API</h1>
        <p class="subtitle">后端服务运行正常运行中...</p>
        <div class="status">✅ 服务状态: 运行中</div>
        
        <div class="api-list">
          <h2>📡 API 接口</h2>
          <div class="api-item"><span class="api-method get">GET</span><span class="api-path">/api/health - 健康检查</span></div>
          <div class="api-item"><span class="api-method post">POST</span><span class="api-path">/api/auth/register - 用户注册</span></div>
          <div class="api-item"><span class="api-method post">POST</span><span class="api-path">/api/auth/login - 用户登录</span></div>
          <div class="api-item"><span class="api-method get">GET</span><span class="api-path">/api/stories - 获取故事列表</span></div>
          <div class="api-item"><span class="api-method get">GET</span><span class="api-path">/api/stories/hot - 热门故事</span></div>
          <div class="api-item"><span class="api-method get">GET</span><span class="api-path">/api/ancient - 古籍传说</span></div>
        </div>
        
        <div class="footer">
          <p>前端地址: <a href="http://localhost:3000" style="color: #dc2626;">http://localhost:3000</a></p>
          <p style="margin-top: 8px;">默认管理员: admin / admin123</p>
        </div>
      </div>
    </body>
    </html>
  `);
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', message: '请求的路径不存在' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`API 首页: http://localhost:${PORT}`);
});

module.exports = app;
