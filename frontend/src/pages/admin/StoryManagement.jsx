import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';

const StoryManagement = () => {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStory, setEditingStory] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: '灵异',
    scene: '校园',
    length: '短篇',
    authorName: '',
    audioUrl: '',
    coverImage: '',
    status: 'published',
  });

  const types = ['短篇', '长篇', '灵异', '悬疑'];
  const scenes = ['校园', '医院', '乡村', '民间'];
  const lengths = ['短篇', '连载'];

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    try {
      const res = await adminAPI.getStories();
      setStories(res.data.stories || []);
    } catch (err) {
      console.error('Failed to load stories:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingStory) {
        await adminAPI.updateStory(editingStory.id, formData);
      } else {
        await adminAPI.createStory(formData);
      }
      setShowModal(false);
      setEditingStory(null);
      resetForm();
      loadStories();
    } catch (err) {
      console.error('Failed to save story:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      type: '灵异',
      scene: '校园',
      length: '短篇',
      authorName: '',
      audioUrl: '',
      coverImage: '',
      status: 'published',
    });
  };

  const handleEdit = (story) => {
    setEditingStory(story);
    setFormData({
      title: story.title,
      content: story.content,
      type: story.type,
      scene: story.scene,
      length: story.length,
      authorName: story.author_name || '',
      audioUrl: story.audio_url || '',
      coverImage: story.cover_image || '',
      status: story.status || 'published',
    });
    setShowModal(true);
  };

  const handleDelete = async (storyId) => {
    if (!window.confirm('确定删除该故事吗？')) return;
    try {
      await adminAPI.deleteStory(storyId);
      loadStories();
    } catch (err) {
      console.error('Failed to delete story:', err);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white">📖 故事管理</h2>
        <button
          onClick={() => {
            setEditingStory(null);
            resetForm();
            setShowModal(true);
          }}
          className="btn-primary"
        >
          + 添加故事
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-400">加载中...</div>
      ) : (
        <div className="bg-dark-800 rounded-xl border border-dark-600 overflow-hidden">
          {stories.length === 0 ? (
            <div className="text-center py-12 text-gray-400">暂无故事，点击上方按钮添加</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-dark-700">
                  <tr>
                    <th className="text-left py-3 px-4 text-gray-300 text-sm font-medium">标题</th>
                    <th className="text-left py-3 px-4 text-gray-300 text-sm font-medium">类型</th>
                    <th className="text-left py-3 px-4 text-gray-300 text-sm font-medium">场景</th>
                    <th className="text-left py-3 px-4 text-gray-300 text-sm font-medium">篇幅</th>
                    <th className="text-left py-3 px-4 text-gray-300 text-sm font-medium">阅读量</th>
                    <th className="text-left py-3 px-4 text-gray-300 text-sm font-medium">状态</th>
                    <th className="text-left py-3 px-4 text-gray-300 text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {stories.map((story) => (
                    <tr key={story.id} className="border-b border-dark-700 hover:bg-dark-700/50">
                      <td className="py-3 px-4 text-white">{story.title}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 bg-accent-red/20 text-accent-red text-xs rounded">
                          {story.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-300 text-sm">{story.scene}</td>
                      <td className="py-3 px-4 text-gray-300 text-sm">{story.length}</td>
                      <td className="py-3 px-4 text-gray-300 text-sm">{story.views || 0}</td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 text-xs rounded ${
                          story.status === 'published' 
                            ? 'bg-green-500/20 text-green-400' 
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {story.status === 'published' ? '已发布' : '待审核'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => handleEdit(story)}
                          className="text-blue-400 hover:text-blue-300 text-sm mr-3"
                        >
                          编辑
                        </button>
                        <button
                          onClick={() => handleDelete(story.id)}
                          className="text-red-400 hover:text-red-300 text-sm"
                        >
                          删除
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-800 rounded-xl p-6 border border-dark-600 max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-white mb-6">
              {editingStory ? '编辑故事' : '添加故事'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">标题</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="input-field w-full"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">类型</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="input-field w-full"
                  >
                    {types.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">场景</label>
                  <select
                    value={formData.scene}
                    onChange={(e) => setFormData({ ...formData, scene: e.target.value })}
                    className="input-field w-full"
                  >
                    {scenes.map((scene) => (
                      <option key={scene} value={scene}>{scene}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">篇幅</label>
                  <select
                    value={formData.length}
                    onChange={(e) => setFormData({ ...formData, length: e.target.value })}
                    className="input-field w-full"
                  >
                    {lengths.map((length) => (
                      <option key={length} value={length}>{length}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">作者</label>
                <input
                  type="text"
                  value={formData.authorName}
                  onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">内容</label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="input-field w-full min-h-[200px]"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">音频URL</label>
                  <input
                    type="text"
                    value={formData.audioUrl}
                    onChange={(e) => setFormData({ ...formData, audioUrl: e.target.value })}
                    className="input-field w-full"
                    placeholder="可选"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">封面图片URL</label>
                  <input
                    type="text"
                    value={formData.coverImage}
                    onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                    className="input-field w-full"
                    placeholder="可选"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  取消
                </button>
                <button type="submit" className="btn-primary">
                  保存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StoryManagement;
