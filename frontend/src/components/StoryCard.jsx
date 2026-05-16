import { Link } from 'react-router-dom';

const StoryCard = ({ story, showType = true }) => {
  return (
    <Link to={`/story/${story.id}`} className="block">
      <div className="bg-dark-800 rounded-xl p-6 card-hover border border-dark-600 h-full">
        <h3 className="text-xl font-bold text-white mb-2 line-clamp-2">{story.title}</h3>
        {showType && (
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="px-2 py-1 bg-accent-red/20 text-accent-red text-xs rounded-full">{story.type}</span>
            <span className="px-2 py-1 bg-dark-600 text-gray-300 text-xs rounded-full">{story.scene}</span>
            <span className="px-2 py-1 bg-dark-600 text-gray-300 text-xs rounded-full">{story.length}</span>
          </div>
        )}
        <p className="text-gray-400 text-sm mb-4 line-clamp-3">{story.content}</p>
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>👁 {story.views}</span>
          <span>❤️ {story.likes}</span>
          <span>⭐ {story.avg_rating?.toFixed(1) || '0'}</span>
        </div>
        {story.author_name && (
          <div className="mt-3 text-sm text-gray-500">
            作者: {story.author_name}
          </div>
        )}
      </div>
    </Link>
  );
};

export default StoryCard;
