import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { forumAPI } from '../services/api';

const STATIC_SECTIONS = [
  { id: 1, name: '鬼门关', description: '通往冥界的入口，讲述最诡异的经历', icon: '🚪', post_count: 0 },
  { id: 2, name: '孟婆亭', description: '遗忘前世的地方，分享令人难忘的故事', icon: '🍵', post_count: 0 },
  { id: 3, name: '奈何桥', description: '生死之间的桥梁，探讨灵异现象', icon: '🌉', post_count: 0 },
  { id: 4, name: '阎王殿', description: '审判之地，讨论道德与报应', icon: '👑', post_count: 0 },
  { id: 5, name: '轮回道', description: '转世轮回，讲述前世今生', icon: '🔄', post_count: 0 }
];

function Forum() {
  const [sections, setSections] = useState(STATIC_SECTIONS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSections();
  }, []);

  const loadSections = async () => {
    try {
      const res = await forumAPI.getSections();
      if (res.data && res.data.length > 0) {
        setSections(res.data);
      }
    } catch (err) {
      console.error('加载版块失败:', err);
    } finally {
      setLoading(false);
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
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-100 mb-2">👻 幽冥论坛</h1>
        <p className="text-gray-400">分享你的灵异经历，与其他鬼故事爱好者交流</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => (
          <Link
            key={section.id}
            to={`/forum/section/${section.id}`}
            className="bg-gray-800 rounded-xl p-6 hover:bg-gray-750 transition-all duration-300 hover:scale-105 border border-gray-700 hover:border-red-600"
          >
            <div className="text-4xl mb-4">{section.icon}</div>
            <h3 className="text-xl font-bold text-gray-100 mb-2">{section.name}</h3>
            <p className="text-gray-400 text-sm mb-4">{section.description}</p>
            <div className="flex items-center text-gray-500 text-sm">
              <span className="bg-gray-700 px-3 py-1 rounded-full">
                {section.post_count || 0} 帖子
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Forum;
