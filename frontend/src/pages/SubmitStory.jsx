import { useState } from 'react';
import { storyAPI } from '../services/api';

const SubmitStory = () => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: '灵异',
    scene: '校园',
    length: '短篇',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const types = ['短篇', '长篇', '灵异', '悬疑'];
  const scenes = ['校园', '医院', '乡村', '民间'];
  const lengths = ['短篇', '连载'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await storyAPI.submitStory(formData);
      setSuccess(true);
      setFormData({ title: '', content: '', type: '灵异', scene: '校园', length: '短篇' });
    } catch (err) {
      console.error('Failed to submit story:', err);
      alert('投稿失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-dark-800 rounded-xl p-8 border border-dark-600">
        <h1 className="text-2xl font-bold text-white mb-6 ghost-text">📝 我要投稿</h1>

        {success && (
          <div className="bg-green-900/50 border border-green-700 text-green-300 px-4 py-3 rounded-lg mb-6">
            投稿成功！我们会尽快审核您的作品。
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">故事标题</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="input-field w-full"
              placeholder="输入故事标题"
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
            <label className="block text-sm font-medium text-gray-300 mb-2">故事内容</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="input-field w-full min-h-[400px]"
              placeholder="在这里写下你的鬼故事..."
              required
            />
          </div>

          <div className="bg-dark-700 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-300 mb-2">投稿须知</h3>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• 投稿内容必须为原创，不得抄袭</li>
              <li>• 禁止发布违法、暴力、色情等内容</li>
              <li>• 审核通常在1-3个工作日内完成</li>
              <li>• 审核通过后将在网站公开发布</li>
            </ul>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-lg">
            {loading ? '提交中...' : '提交投稿'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SubmitStory;
