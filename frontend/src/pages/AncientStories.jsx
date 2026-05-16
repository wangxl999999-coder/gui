import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ancientAPI } from '../services/api';

const AncientStories = () => {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [pagination, setPagination] = useState({ total: 0, pages: 0, page: 1 });

  useEffect(() => {
    loadStories();
  }, [category, pagination.page]);

  const loadStories = async () => {
    setLoading(true);
    try {
      const res = await ancientAPI.getStories({
        category,
        page: pagination.page,
        limit: 10,
      });
      setStories(res.data.stories);
      setPagination({
        ...pagination,
        total: res.data.total,
        pages: res.data.pages,
      });
    } catch (err) {
      console.error('Failed to load ancient stories:', err);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['古籍', '民间'];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-4 ghost-text">📜 古籍传说</h1>
        <p className="text-gray-400">
          收录来自古籍、民间传说的真实鬼怪故事，带你领略传统文化中的灵异世界
        </p>
      </div>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => { setCategory(''); setPagination({ ...pagination, page: 1 }); }}
          className={`px-4 py-2 rounded-lg transition-colors ${
            !category
              ? 'bg-accent-red text-white'
              : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
          }`}
        >
          全部
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => { setCategory(cat); setPagination({ ...pagination, page: 1 }); }}
            className={`px-4 py-2 rounded-lg transition-colors ${
              category === cat
                ? 'bg-accent-red text-white'
                : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">加载中...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stories.map((story) => (
              <Link
                key={story.id}
                to={`/ancient/${story.id}`}
                className="block bg-dark-800 rounded-xl p-6 border border-dark-600 card-hover"
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-xl font-bold text-white">{story.title}</h3>
                  <span className="px-2 py-1 bg-dark-600 text-gray-300 text-xs rounded-full">
                    {story.category}
                  </span>
                </div>
                <div className="flex gap-2 mb-3">
                  <span className="px-2 py-1 bg-accent-red/20 text-accent-red text-xs rounded">
                    {story.source}
                  </span>
                  {story.dynasty && (
                    <span className="px-2 py-1 bg-dark-600 text-gray-300 text-xs rounded">
                      {story.dynasty}
                    </span>
                  )}
                </div>
                <p className="text-gray-400 text-sm line-clamp-3 mb-4">{story.content}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span>👁 {story.views} 阅读</span>
                </div>
              </Link>
            ))}
          </div>

          {stories.length === 0 && (
            <div className="text-center py-12 text-gray-400">暂无故事</div>
          )}

          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: pagination.pages }, (_, i) => (
                <button
                  key={i + 1}
                  onClick={() => setPagination({ ...pagination, page: i + 1 })}
                  className={`px-4 py-2 rounded-lg ${
                    pagination.page === i + 1
                      ? 'bg-accent-red text-white'
                      : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AncientStories;
