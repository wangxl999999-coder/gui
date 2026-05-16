import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { forumAPI } from '../services/api';
import useAuthStore from '../store/useAuthStore';

function ForumPost() {
  const { postId } = useParams();
  const { user } = useAuthStore();
  const [post, setPost] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newReply, setNewReply] = useState('');

  useEffect(() => {
    loadPost();
    loadReplies();
  }, [postId]);

  const loadPost = async () => {
    try {
      const res = await forumAPI.getPost(postId);
      setPost(res.data);
    } catch (err) {
      console.error('加载帖子失败:', err);
    }
  };

  const loadReplies = async () => {
    try {
      const res = await forumAPI.getReplies(postId);
      setReplies(res.data.replies || []);
    } catch (err) {
      console.error('加载回复失败:', err);
    }
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!newReply.trim()) return;

    try {
      await forumAPI.createReply(postId, { content: newReply });
      setNewReply('');
      loadReplies();
      loadPost();
    } catch (err) {
      alert('回复失败，请重试');
    }
  };

  const handleLike = async () => {
    try {
      await forumAPI.likePost(postId);
      loadPost();
    } catch (err) {
      console.error('点赞失败:', err);
    }
  };

  if (loading && !post) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Link to={`/forum/section/${post?.section_id}`} className="text-red-400 hover:text-red-300 mb-6 inline-block">
        ← 返回版块
      </Link>

      <div className="bg-gray-800 rounded-xl p-6 mb-6 border border-gray-700">
        <h1 className="text-2xl font-bold text-gray-100 mb-4">{post?.title}</h1>
        <div className="flex items-center gap-4 mb-6 pb-4 border-b border-gray-700">
          <span className="flex items-center gap-2 text-gray-400">
            <span className="text-xl">{getLevelIcon(post?.user_level)}</span>
            <span className="font-medium">{post?.username}</span>
            <span className="text-red-400 text-sm">[{post?.user_level}]</span>
          </span>
          <span className="text-gray-500 text-sm">
            {new Date(post?.created_at).toLocaleString()}
          </span>
        </div>
        <div className="prose prose-invert max-w-none">
          <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">{post?.content}</p>
        </div>
        <div className="flex items-center gap-4 mt-6 pt-4 border-t border-gray-700">
          <button
            onClick={handleLike}
            className="flex items-center gap-2 text-gray-400 hover:text-red-400 transition-colors"
          >
            ❤️ {post?.likes}
          </button>
          <span className="text-gray-500">👁️ {post?.views}</span>
          <span className="text-gray-500">💬 {post?.replies_count} 回复</span>
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-100 mb-4">回复 ({replies.length})</h2>

        {user && (
          <form onSubmit={handleSubmitReply} className="mb-6">
            <textarea
              placeholder="写下你的回复..."
              value={newReply}
              onChange={(e) => setNewReply(e.target.value)}
              rows={3}
              className="w-full bg-gray-800 text-gray-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 border border-gray-700 resize-none"
            />
            <div className="flex justify-end mt-3">
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                发表回复
              </button>
            </div>
          </form>
        )}

        <div className="space-y-4">
          {replies.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <p>还没有回复，来说点什么吧...</p>
            </div>
          ) : (
            replies.map((reply) => (
              <div key={reply.id} className="bg-gray-800 rounded-xl p-5 border border-gray-700">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xl">{getLevelIcon(reply.user_level)}</span>
                  <span className="font-medium text-gray-100">{reply.username}</span>
                  <span className="text-red-400 text-sm">[{reply.user_level || '幽灵'}]</span>
                  <span className="text-gray-500 text-sm ml-auto">
                    {new Date(reply.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-gray-300 whitespace-pre-wrap">{reply.content}</p>
                <div className="mt-3">
                  <span className="text-gray-500 text-sm">❤️ {reply.likes}</span>
                </div>
              </div>
            ))
          )}
        </div>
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

export default ForumPost;
