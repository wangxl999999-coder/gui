import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { forumAPI } from '../services/api';
import useAuthStore from '../store/useAuthStore';

function ForumSection() {
  const { sectionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [posts, setPosts] = useState([]);
  const [section, setSection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showNewPost, setShowNewPost] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '' });

  useEffect(() => {
    loadSection();
    loadPosts();
  }, [sectionId]);

  const loadSection = async () => {
    try {
      const res = await forumAPI.getSections();
      const found = res.data.find(s => s.id === parseInt(sectionId));
      setSection(found);
    } catch (err) {
      console.error('加载版块失败:', err);
    }
  };

  const loadPosts = async () => {
    try {
      const res = await forumAPI.getPosts(sectionId);
      setPosts(res.data.posts || []);
    } catch (err) {
      console.error('加载帖子失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPost.title || !newPost.content) return;

    try {
      await forumAPI.createPost(sectionId, newPost);
      setShowNewPost(false);
      setNewPost({ title: '', content: '' });
      loadPosts();
      alert('帖子发布成功！');
    } catch (err) {
      alert('发布失败，请重试');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link to="/forum" className="text-red-400 hover:text-red-300 mb-4 inline-block">
          ← 返回论坛首页
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-100 flex items-center gap-2">
              <span className="text-3xl">{section?.icon}</span>
              {section?.name}
            </h1>
            <p className="text-gray-400 mt-1">{section?.description}</p>
          </div>
          {user && (
            <button
              onClick={() => setShowNewPost(!showNewPost)}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              + 发布新帖
            </button>
          )}
        </div>
      </div>

      {showNewPost && (
        <div className="bg-gray-800 rounded-xl p-6 mb-6 border border-gray-700">
          <h3 className="text-lg font-bold text-gray-100 mb-4">发布新帖子</h3>
          <form onSubmit={handleCreatePost}>
            <input
              type="text"
              placeholder="帖子标题"
              value={newPost.title}
              onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
              className="w-full bg-gray-700 text-gray-100 rounded-lg px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <textarea
              placeholder="帖子内容..."
              value={newPost.content}
              onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
              rows={5}
              className="w-full bg-gray-700 text-gray-100 rounded-lg px-4 py-3 mb-4 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
            />
            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                发布
              </button>
              <button
                type="button"
                onClick={() => setShowNewPost(false)}
                className="bg-gray-600 hover:bg-gray-500 text-white px-6 py-2 rounded-lg transition-colors"
              >
                取消
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <div className="text-5xl mb-4">👻</div>
            <p>这个版块还没有帖子</p>
            <p className="text-sm mt-2">成为第一个发帖的人吧！</p>
          </div>
        ) : (
          posts.map((post) => (
            <Link
              key={post.id}
              to={`/forum/post/${post.id}`}
              className="block bg-gray-800 rounded-xl p-5 hover:bg-gray-750 transition-all border border-gray-700 hover:border-gray-600"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-100 mb-2 hover:text-red-400 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-gray-400 text-sm line-clamp-2 mb-3">
                    {post.content}
                  </p>
                  <div className="flex items-center gap-4 text-gray-500 text-sm">
                    <span className="flex items-center gap-1">
                      <span className="text-lg">{post.user_level ? getLevelIcon(post.user_level) : '👻'}</span>
                      {post.username}
                    </span>
                    <span>👁️ {post.views}</span>
                    <span>💬 {post.replies_count}</span>
                    <span>❤️ {post.likes}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}

function getLevelIcon(level) {
  const icons = {
    '幽灵': '👻',
    '游魂': '💀',
    '恶鬼': '👹',
    '妖道': '🧙',
    '判官': '⚖️',
    '阎罗': '👑',
    '地藏': '🙏'
  };
  return icons[level] || '👻';
}

export default ForumSection;
