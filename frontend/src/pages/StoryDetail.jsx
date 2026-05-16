import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { storyAPI, userAPI, commentAPI } from '../services/api';
import useAuthStore from '../store/useAuthStore';
import AudioPlayer from '../components/AudioPlayer';
import CommentSection from '../components/CommentSection';
import Rating from '../components/Rating';

const StoryDetail = () => {
  const { id } = useParams();
  const { isAuthenticated } = useAuthStore();
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const contentRef = useRef(null);

  useEffect(() => {
    loadStory();
    if (isAuthenticated) {
      loadBookmark();
    }
  }, [id, isAuthenticated]);

  const loadStory = async () => {
    try {
      const res = await storyAPI.getStory(id);
      setStory(res.data);
    } catch (err) {
      console.error('Failed to load story:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadBookmark = async () => {
    try {
      const res = await userAPI.getBookmark(id);
      if (res.data && contentRef.current) {
        setTimeout(() => {
          window.scrollTo(0, res.data.scroll_position);
        }, 500);
      }
    } catch (err) {
      console.error('Failed to load bookmark:', err);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      alert('请先登录');
      return;
    }
    try {
      const res = await storyAPI.likeStory(id);
      setIsLiked(res.data.liked);
    } catch (err) {
      console.error('Failed to like story:', err);
    }
  };

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      alert('请先登录');
      return;
    }
    try {
      const res = await userAPI.toggleFavorite(id);
      setIsFavorited(res.data.favorited);
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: story.title,
        text: story.content.substring(0, 100) + '...',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('链接已复制到剪贴板');
    }
  };

  const handleScroll = () => {
    if (isAuthenticated) {
      const scrollPosition = window.scrollY;
      userAPI.addBookmark({ storyId: id, scrollPosition });
    }
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [id, isAuthenticated]);

  if (loading) {
    return <div className="text-center py-12 text-gray-400">加载中...</div>;
  }

  if (!story) {
    return <div className="text-center py-12 text-gray-400">故事不存在</div>;
  }

  return (
    <div className="max-w-4xl mx-auto" ref={contentRef}>
      <article className="bg-dark-800 rounded-xl p-8 border border-dark-600">
        <h1 className="text-3xl font-bold text-white mb-4 ghost-text">{story.title}</h1>
        
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="px-3 py-1 bg-accent-red/20 text-accent-red text-sm rounded-full">{story.type}</span>
          <span className="px-3 py-1 bg-dark-600 text-gray-300 text-sm rounded-full">{story.scene}</span>
          <span className="px-3 py-1 bg-dark-600 text-gray-300 text-sm rounded-full">{story.length}</span>
        </div>

        <div className="flex items-center justify-between mb-6 pb-6 border-b border-dark-600">
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <span>👁 {story.views} 阅读</span>
            <span>❤️ {story.likes} 喜欢</span>
            <span>⭐ {story.avg_rating?.toFixed(1) || '0'} 评分</span>
          </div>
          {story.author_name && (
            <span className="text-sm text-gray-400">作者: {story.author_name}</span>
          )}
        </div>

        {story.audio_url && (
          <div className="mb-8">
            <AudioPlayer audioUrl={story.audio_url} title={story.title} />
          </div>
        )}

        <div className="prose prose-invert max-w-none mb-8">
          {story.content.split('\n').map((paragraph, index) => (
            <p key={index} className="text-gray-300 leading-relaxed mb-4 text-lg">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="flex items-center justify-between pt-6 border-t border-dark-600">
          <div className="flex items-center gap-4">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                isLiked
                  ? 'bg-accent-red text-white'
                  : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
              }`}
            >
              ❤️ 喜欢
            </button>
            <button
              onClick={handleFavorite}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                isFavorited
                  ? 'bg-accent-orange text-white'
                  : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
              }`}
            >
              ⭐ 收藏
            </button>
            <button
              onClick={handleShare}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-dark-700 text-gray-300 hover:bg-dark-600 transition-colors"
            >
              🔗 分享
            </button>
          </div>
          <Rating
            storyId={id}
            currentRating={story.avg_rating}
            userRating={userRating}
            setUserRating={setUserRating}
          />
        </div>
      </article>

      <div className="mt-8">
        <CommentSection storyId={id} />
      </div>
    </div>
  );
};

export default StoryDetail;
