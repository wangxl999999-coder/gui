import { useState } from 'react';
import { storyAPI } from '../services/api';
import useAuthStore from '../store/useAuthStore';

const Rating = ({ storyId, currentRating, userRating, setUserRating }) => {
  const { isAuthenticated } = useAuthStore();
  const [hoverRating, setHoverRating] = useState(0);

  const handleRate = async (rating) => {
    if (!isAuthenticated) {
      alert('请先登录');
      return;
    }
    try {
      await storyAPI.rateStory(storyId, rating);
      setUserRating(rating);
    } catch (err) {
      console.error('Failed to rate story:', err);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-400">恐怖度评分:</span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
          <button
            key={star}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            onClick={() => handleRate(star)}
            className={`text-xl transition-colors ${
              (hoverRating || userRating || currentRating) >= star
                ? 'text-accent-red'
                : 'text-gray-600'
            }`}
          >
            ★
          </button>
        ))}
      </div>
      <span className="text-sm text-gray-400">({currentRating?.toFixed(1) || '0'}/10)</span>
    </div>
  );
};

export default Rating;
