import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { settingsAPI } from '../services/api';
import useAuthStore from '../store/useAuthStore';

function RecommendedStories() {
  const { isAuthenticated } = useAuthStore();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      loadRecommendations();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const loadRecommendations = async () => {
    try {
      const res = await settingsAPI.getRecommendations();
      setStories(res.data);
    } catch (err) {
      console.error('加载推荐失败:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-700 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (stories.length === 0) {
    return null;
  }

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <h2 className="text-xl font-bold text-gray-100 mb-4 flex items-center gap-2">
        <span>✨</span>
        猜你喜欢
      </h2>
      <div className="space-y-3">
        {stories.slice(0, 5).map((story) => (
          <Link
            key={story.id}
            to={`/story/${story.id}`}
            className="block bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors"
          >
            <h3 className="text-gray-100 font-medium mb-2 truncate">{story.title}</h3>
            <div className="flex items-center gap-3 text-sm text-gray-400">
              <span>{story.author_name || '匿名'}</span>
              <span>👁 {story.views || 0}</span>
              <span>❤️ {story.likes || 0}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default RecommendedStories;
