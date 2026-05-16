import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ancientAPI } from '../services/api';
import AudioPlayer from '../components/AudioPlayer';

const AncientDetail = () => {
  const { id } = useParams();
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStory();
  }, [id]);

  const loadStory = async () => {
    try {
      const res = await ancientAPI.getStory(id);
      setStory(res.data);
    } catch (err) {
      console.error('Failed to load story:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-400">加载中...</div>;
  }

  if (!story) {
    return <div className="text-center py-12 text-gray-400">故事不存在</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      <article className="bg-dark-800 rounded-xl p-8 border border-dark-600">
        <h1 className="text-3xl font-bold text-white mb-4 ghost-text">{story.title}</h1>

        <div className="flex flex-wrap gap-2 mb-6">
          <span className="px-3 py-1 bg-accent-red/20 text-accent-red text-sm rounded-full">
            {story.source}
          </span>
          {story.dynasty && (
            <span className="px-3 py-1 bg-dark-600 text-gray-300 text-sm rounded-full">
              {story.dynasty}
            </span>
          )}
          <span className="px-3 py-1 bg-dark-600 text-gray-300 text-sm rounded-full">
            {story.category}
          </span>
        </div>

        {story.audio_url && (
          <div className="mb-8">
            <AudioPlayer audioUrl={story.audio_url} title={story.title} />
          </div>
        )}

        <div className="prose prose-invert max-w-none">
          {story.content.split('\n').map((paragraph, index) => (
            <p key={index} className="text-gray-300 leading-relaxed mb-4 text-lg">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-dark-600">
          <div className="flex items-center justify-between text-sm text-gray-400">
            <span>👁 {story.views} 阅读</span>
            <span>📅 {new Date(story.created_at).toLocaleDateString('zh-CN')}</span>
          </div>
        </div>
      </article>
    </div>
  );
};

export default AncientDetail;
