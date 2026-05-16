import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userAPI } from '../services/api';
import useAuthStore from '../store/useAuthStore';

const UserCenter = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('bookmarks');
  const [bookmarks, setBookmarks] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    loadUserData();
  }, [activeTab]);

  const loadUserData = async () => {
    try {
      if (activeTab === 'bookmarks') {
        const res = await userAPI.getBookmarks();
        setBookmarks(res.data);
      } else if (activeTab === 'favorites') {
        const res = await userAPI.getFavorites();
        setFavorites(res.data);
      } else if (activeTab === 'submissions') {
        const res = await userAPI.getSubmissions();
        setSubmissions(res.data);
      }
    } catch (err) {
      console.error('Failed to load user data:', err);
    }
  };

  const tabs = [
    { id: 'bookmarks', label: '阅读历史' },
    { id: 'favorites', label: '我的收藏' },
    { id: 'submissions', label: '我的投稿' },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'text-green-400';
      case 'rejected': return 'text-red-400';
      default: return 'text-yellow-400';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'approved': return '已通过';
      case 'rejected': return '已拒绝';
      default: return '审核中';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-dark-800 rounded-xl p-6 border border-dark-600 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-dark-600 rounded-full flex items-center justify-center text-3xl">
            👤
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{user?.username}</h1>
            <p className="text-gray-400">{user?.email}</p>
            <p className="text-sm text-accent-red mt-1">
              {user?.role === 'admin' ? '管理员' : '普通用户'}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-dark-800 rounded-xl border border-dark-600 overflow-hidden">
        <div className="flex border-b border-dark-600">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-4 text-center transition-colors ${
                activeTab === tab.id
                  ? 'bg-dark-700 text-white border-b-2 border-accent-red'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'bookmarks' && (
            <div className="space-y-4">
              {bookmarks.length === 0 ? (
                <p className="text-center text-gray-500 py-8">暂无阅读记录</p>
              ) : (
                bookmarks.map((bookmark) => (
                  <Link
                    key={bookmark.id}
                    to={`/story/${bookmark.story_id}`}
                    className="block bg-dark-700 rounded-lg p-4 hover:bg-dark-600 transition-colors"
                  >
                    <h3 className="text-white font-medium mb-2">{bookmark.title}</h3>
                    <p className="text-sm text-gray-400">
                      上次阅读: {new Date(bookmark.last_read_at).toLocaleString('zh-CN')}
                    </p>
                  </Link>
                ))
              )}
            </div>
          )}

          {activeTab === 'favorites' && (
            <div className="space-y-4">
              {favorites.length === 0 ? (
                <p className="text-center text-gray-500 py-8">暂无收藏</p>
              ) : (
                favorites.map((fav) => (
                  <Link
                    key={fav.id}
                    to={`/story/${fav.story_id}`}
                    className="block bg-dark-700 rounded-lg p-4 hover:bg-dark-600 transition-colors"
                  >
                    <h3 className="text-white font-medium mb-2">{fav.title}</h3>
                    <p className="text-sm text-gray-400">作者: {fav.author_name}</p>
                  </Link>
                ))
              )}
            </div>
          )}

          {activeTab === 'submissions' && (
            <div className="space-y-4">
              {submissions.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">暂无投稿</p>
                  <Link to="/submit" className="btn-primary inline-block">
                    去投稿
                  </Link>
                </div>
              ) : (
                submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="bg-dark-700 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-white font-medium">{sub.title}</h3>
                      <span className={`text-sm ${getStatusColor(sub.status)}`}>
                        {getStatusText(sub.status)}
                      </span>
                    </div>
                    <div className="flex gap-2 mb-2">
                      <span className="px-2 py-1 bg-dark-600 text-gray-400 text-xs rounded">
                        {sub.type}
                      </span>
                      <span className="px-2 py-1 bg-dark-600 text-gray-400 text-xs rounded">
                        {sub.scene}
                      </span>
                      <span className="px-2 py-1 bg-dark-600 text-gray-400 text-xs rounded">
                        {sub.length}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400">
                      提交时间: {new Date(sub.submitted_at).toLocaleString('zh-CN')}
                    </p>
                    {sub.admin_notes && (
                      <p className="text-sm text-yellow-400 mt-2">
                        审核意见: {sub.admin_notes}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserCenter;
