import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { userAPI, pointsAPI } from '../services/api';
import useAuthStore from '../store/useAuthStore';

const UserCenter = () => {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('bookmarks');
  const [bookmarks, setBookmarks] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [userPoints, setUserPoints] = useState(null);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    loadUserData();
  }, [activeTab]);

  useEffect(() => {
    loadUserPoints();
  }, []);

  const loadUserPoints = async () => {
    try {
      const res = await pointsAPI.getMyPoints();
      setUserPoints(res.data);
    } catch (err) {
      console.error('Failed to load points:', err);
    }
  };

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
      } else if (activeTab === 'points') {
        const res = await pointsAPI.getTransactions();
        setTransactions(res.data.transactions || []);
      }
    } catch (err) {
      console.error('Failed to load user data:', err);
    }
  };

  const tabs = [
    { id: 'bookmarks', label: '阅读历史' },
    { id: 'favorites', label: '我的收藏' },
    { id: 'submissions', label: '我的投稿' },
    { id: 'points', label: '积分记录' },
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

  const LEVEL_REQUIREMENTS = [
    { level: '幽灵', min: 0 },
    { level: '游魂', min: 100 },
    { level: '恶鬼', min: 300 },
    { level: '妖道', min: 600 },
    { level: '判官', min: 1000 },
    { level: '阎罗', min: 2000 },
    { level: '地藏', min: 5000 }
  ];

  const getLevelIcon = (level) => {
    const icons = {
      '幽灵': '👻',
      '游魂': '💀',
      '恶鬼': '👹',
      '妖道': '🧙',
      '判官': '⚖️',
      '阎罗': '👑',
      '地藏': '🙏'
    };
    return icons[level] || '👻';
  };

  const getNextLevelPoints = (currentPoints) => {
    for (let i = LEVEL_REQUIREMENTS.length - 1; i >= 0; i--) {
      if (currentPoints >= LEVEL_REQUIREMENTS[i].min) {
        if (i === LEVEL_REQUIREMENTS.length - 1) {
          return '已满级';
        }
        return LEVEL_REQUIREMENTS[i + 1].min - currentPoints;
      }
    }
    return LEVEL_REQUIREMENTS[1].min - currentPoints;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center text-3xl">
            👤
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-100">{user?.username}</h1>
            <p className="text-gray-400">{user?.email}</p>
            <p className="text-sm text-red-400 mt-1">
              {user?.role === 'admin' ? '管理员' : '普通用户'}
            </p>
          </div>
        </div>

        {userPoints && (
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-700">
            <div className="text-center">
              <div className="text-4xl mb-2">{getLevelIcon(userPoints.level)}</div>
              <div className="text-2xl font-bold text-red-400">{userPoints.level}</div>
              <div className="text-sm text-gray-400">当前等级</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-400">{userPoints.points}</div>
              <div className="text-sm text-gray-400">累计积分</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">
                {getNextLevelPoints(userPoints.points)}
              </div>
              <div className="text-sm text-gray-400">下一等级还需</div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
        <div className="flex border-b border-gray-700">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-4 text-center transition-colors ${
                activeTab === tab.id
                  ? 'bg-gray-700 text-gray-100 border-b-2 border-red-500'
                  : 'text-gray-400 hover:text-gray-100'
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
                    className="block bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors"
                  >
                    <h3 className="text-gray-100 font-medium mb-2">{bookmark.title}</h3>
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
                    className="block bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition-colors"
                  >
                    <h3 className="text-gray-100 font-medium mb-2">{fav.title}</h3>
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
                  <Link to="/submit" className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg inline-block">
                    去投稿
                  </Link>
                </div>
              ) : (
                submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="bg-gray-700 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-gray-100 font-medium">{sub.title}</h3>
                      <span className={`text-sm ${getStatusColor(sub.status)}`}>
                        {getStatusText(sub.status)}
                      </span>
                    </div>
                    <div className="flex gap-2 mb-2">
                      <span className="px-2 py-1 bg-gray-600 text-gray-400 text-xs rounded">
                        {sub.type}
                      </span>
                      <span className="px-2 py-1 bg-gray-600 text-gray-400 text-xs rounded">
                        {sub.scene}
                      </span>
                      <span className="px-2 py-1 bg-gray-600 text-gray-400 text-xs rounded">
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

          {activeTab === 'points' && (
            <div className="space-y-4">
              {transactions.length === 0 ? (
                <p className="text-center text-gray-500 py-8">暂无积分记录</p>
              ) : (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="bg-gray-700 rounded-lg p-4 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-gray-100 font-medium">{tx.reason}</p>
                      <p className="text-sm text-gray-400">
                        {new Date(tx.created_at).toLocaleString('zh-CN')}
                      </p>
                    </div>
                    <div className={`text-xl font-bold ${tx.points > 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {tx.points > 0 ? '+' : ''}{tx.points}
                    </div>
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
