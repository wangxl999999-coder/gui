# 鬼故事网站

一个功能完整的鬼故事分享平台，包含内容分类、用户投稿、管理后台、古籍整合、音频播放、互动社区等功能。

## 功能特性

### 1. 内容分类系统
- **类型分类**: 短篇、长篇、灵异、悬疑
- **场景分类**: 校园、医院、乡村、民间
- **篇幅分类**: 短篇、连载

### 2. 用户系统
- 用户注册/登录
- JWT 身份认证
- 用户个人中心

### 3. 投稿系统
- 登录用户可以投稿
- 管理员后台审核
- 审核状态跟踪

### 4. 管理后台
- 用户管理（删除、角色变更）
- 投稿审核（通过/拒绝）
- 故事管理（添加、编辑、删除）

### 5. 古籍资源整合
- 收录《聊斋志异》《搜神记》等古籍故事
- 民间传说分类整理
- 支持音频播放

### 6. 音频播放功能
- 每篇文章支持在线音频播放
- 播放控制（播放/暂停、进度条）

### 7. 互动体验
- 评论系统（添加、删除、点赞）
- 故事点赞
- 分享功能

### 8. 收藏与阅读进度
- 故事收藏功能
- 阅读进度自动保存
- 阅读历史记录

### 9. 评分与排行榜
- 恐怖度评分（1-10分）
- 热门排行榜
- 按评分排序

## 技术栈

### 后端
- Node.js + Express
- SQLite 数据库
- JWT 身份认证
- bcrypt 密码加密

### 前端
- React 18
- Vite
- React Router
- Zustand 状态管理
- Axios HTTP 客户端
- Tailwind CSS

## 项目结构

```
ghost-story-website/
├── backend/                 # 后端服务
│   ├── routes/             # API 路由
│   │   ├── auth.js        # 认证相关
│   │   ├── stories.js     # 故事相关
│   │   ├── users.js       # 用户相关
│   │   ├── admin.js       # 管理后台
│   │   ├── comments.js    # 评论相关
│   │   └── ancient.js     # 古籍故事
│   ├── middleware/         # 中间件
│   │   └── auth.js        # 认证中间件
│   ├── database.js         # 数据库初始化
│   ├── server.js           # 服务器入口
│   ├── .env               # 环境变量
│   └── package.json       # 后端依赖
├── frontend/               # 前端应用
│   ├── src/
│   │   ├── components/    # 组件
│   │   ├── pages/         # 页面
│   │   │   ├── admin/     # 管理后台页面
│   │   │   └── ...        # 其他页面
│   │   ├── store/         # 状态管理
│   │   ├── services/      # API 服务
│   │   ├── App.jsx        # 应用入口
│   │   ├── main.jsx       # 渲染入口
│   │   └── index.css      # 全局样式
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json       # 前端依赖
└── README.md
```

## 快速开始

### 1. 启动后端服务

```bash
cd backend
npm install
npm start
```

后端服务将在 http://localhost:3001 启动

### 2. 启动前端应用

```bash
cd frontend
npm install
npm run dev
```

前端应用将在 http://localhost:3000 启动

### 默认管理员账号

- 用户名: `admin`
- 密码: `admin123`

## API 接口文档

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录

### 故事接口
- `GET /api/stories` - 获取故事列表
- `GET /api/stories/:id` - 获取故事详情
- `GET /api/stories/hot` - 获取热门故事
- `POST /api/stories/:id/like` - 点赞/取消点赞
- `POST /api/stories/:id/rate` - 评分
- `POST /api/stories/submit` - 投稿

### 用户接口
- `GET /api/users/profile` - 获取用户信息
- `GET /api/users/bookmarks` - 获取阅读历史
- `POST /api/users/bookmarks` - 保存阅读进度
- `GET /api/users/favorites` - 获取收藏列表
- `POST /api/users/favorites` - 收藏/取消收藏
- `GET /api/users/submissions` - 获取投稿记录

### 管理后台接口
- `GET /api/admin/users` - 获取用户列表
- `DELETE /api/admin/users/:id` - 删除用户
- `PUT /api/admin/users/:id/role` - 变更用户角色
- `GET /api/admin/submissions` - 获取投稿列表
- `PUT /api/admin/submissions/:id/review` - 审核投稿
- `POST /api/admin/stories` - 添加故事
- `PUT /api/admin/stories/:id` - 编辑故事
- `DELETE /api/admin/stories/:id` - 删除故事

### 评论接口
- `GET /api/comments/story/:storyId` - 获取故事评论
- `POST /api/comments` - 添加评论
- `POST /api/comments/:id/like` - 点赞评论
- `DELETE /api/comments/:id` - 删除评论

### 古籍接口
- `GET /api/ancient` - 获取古籍故事列表
- `GET /api/ancient/:id` - 获取古籍故事详情

## 使用说明

1. **浏览故事**: 无需登录即可浏览公开故事
2. **投稿**: 登录后可在"我要投稿"页面提交作品
3. **收藏**: 登录后可收藏喜欢的故事
4. **评论**: 登录后可在故事详情页发表评论
5. **管理后台**: 管理员可访问 `/admin` 进行管理操作

## 预置数据

系统预置了以下古籍故事供浏览：
- 《聊斋志异·聂小倩》
- 《搜神记·干将莫邪》
- 《民间传说·鬼打墙》
- 《太平广记·宋定伯捉鬼》
