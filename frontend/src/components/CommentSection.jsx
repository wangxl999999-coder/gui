import { useState, useEffect } from 'react';
import { commentAPI } from '../services/api';
import useAuthStore from '../store/useAuthStore';

const CommentSection = ({ storyId }) => {
  const { isAuthenticated, user } = useAuthStore();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadComments();
  }, [storyId]);

  const loadComments = async () => {
    try {
      const res = await commentAPI.getComments(storyId);
      setComments(res.data);
    } catch (err) {
      console.error('Failed to load comments:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !isAuthenticated) return;

    setLoading(true);
    try {
      const res = await commentAPI.createComment({
        storyId,
        content: newComment,
      });
      setComments([res.data, ...comments]);
      setNewComment('');
    } catch (err) {
      console.error('Failed to create comment:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (commentId) => {
    try {
      await commentAPI.likeComment(commentId);
      setComments(comments.map((c) =>
        c.id === commentId ? { ...c, likes: c.likes + 1 } : c
      ));
    } catch (err) {
      console.error('Failed to like comment:', err);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('确定删除这条评论吗？')) return;
    try {
      await commentAPI.deleteComment(commentId);
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (err) {
      console.error('Failed to delete comment:', err);
    }
  };

  return (
    <div className="bg-dark-800 rounded-xl p-6 border border-dark-600">
      <h3 className="text-xl font-bold text-white mb-6">💬 评论区</h3>

      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="mb-6">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="写下你的评论..."
            className="w-full bg-dark-700 border border-dark-500 rounded-lg p-4 text-white resize-none focus:outline-none focus:border-accent-red transition-colors"
            rows={3}
          />
          <div className="flex justify-end mt-3">
            <button
              type="submit"
              disabled={loading || !newComment.trim()}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              发表评论
            </button>
          </div>
        </form>
      ) : (
        <p className="text-gray-400 mb-6 text-center">
          请先登录后发表评论
        </p>
      )}

      <div className="space-y-4">
        {comments.map((comment) => (
          <div
            key={comment.id}
            className="bg-dark-700 rounded-lg p-4 border border-dark-500"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-accent-red font-medium">{comment.username}</span>
                <span className="text-sm text-gray-500">
                  {new Date(comment.created_at).toLocaleString('zh-CN')}
                </span>
              </div>
              {(user?.id === comment.user_id || user?.role === 'admin') && (
                <button
                  onClick={() => handleDelete(comment.id)}
                  className="text-sm text-gray-500 hover:text-red-500 transition-colors"
                >
                  删除
                </button>
              )}
            </div>
            <p className="text-gray-300 mb-3">{comment.content}</p>
            <button
              onClick={() => handleLike(comment.id)}
              className="text-sm text-gray-400 hover:text-accent-red transition-colors"
            >
              ❤️ {comment.likes}
            </button>
          </div>
        ))}

        {comments.length === 0 && (
          <p className="text-center text-gray-500 py-8">暂无评论，来抢沙发吧！</p>
        )}
      </div>
    </div>
  );
};

export default CommentSection;
