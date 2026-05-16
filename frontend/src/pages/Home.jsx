import { useState, useEffect } from 'react';
import { storyAPI } from '../services/api';
import StoryCard from '../components/StoryCard';
import FilterSidebar from '../components/FilterSidebar';
import RecommendedStories from '../components/RecommendedStories';

const Home = () => {
  const [stories, setStories] = useState([]);
  const [hotStories, setHotStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: '',
    scene: '',
    length: '',
    sort: 'new',
    page: 1,
  });
  const [pagination, setPagination] = useState({ total: 0, pages: 0 });

  useEffect(() => {
    loadHotStories();
  }, []);

  useEffect(() => {
    loadStories();
  }, [filters]);

  const loadHotStories = async () => {
    try {
      const res = await storyAPI.getHotStories();
      setHotStories(res.data);
    } catch (err) {
      console.error('Failed to load hot stories:', err);
    }
  };

  const loadStories = async () => {
    setLoading(true);
    try {
      const res = await storyAPI.getStories(filters);
      setStories(res.data.stories);
      setPagination({ total: res.data.total, pages: res.data.pages });
    } catch (err) {
      console.error('Failed to load stories:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-8">
      <div className="w-64 flex-shrink-0 space-y-6">
        <FilterSidebar filters={filters} setFilters={setFilters} />
        <RecommendedStories />
      </div>

      <div className="flex-1">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            🔥 热门排行
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hotStories.slice(0, 3).map((story) => (
              <StoryCard key={story.id} story={story} />
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-white mb-4">📖 全部故事</h2>
          {loading ? (
            <div className="text-center py-12 text-gray-400">加载中...</div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {stories.map((story) => (
                  <StoryCard key={story.id} story={story} />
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
                      onClick={() => setFilters({ ...filters, page: i + 1 })}
                      className={`px-4 py-2 rounded-lg ${
                        filters.page === i + 1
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
      </div>
    </div>
  );
};

export default Home;
