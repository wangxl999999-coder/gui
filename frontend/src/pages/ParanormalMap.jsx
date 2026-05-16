import { useState, useEffect } from 'react';
import { locationAPI } from '../services/api';
import useAuthStore from '../store/useAuthStore';

const STATIC_EVENT_TYPES = [
  { value: 'haunted_house', label: '凶宅', icon: '🏚️' },
  { value: 'cemetery', label: '墓地', icon: '🪦' },
  { value: 'forest', label: '诡异森林', icon: '🌲' },
  { value: 'hospital', label: '废弃医院', icon: '🏥' },
  { value: 'school', label: '灵异校园', icon: '🏫' },
  { value: 'road', label: '死亡公路', icon: '🛣️' },
  { value: 'other', label: '其他', icon: '❓' }
];

function getLevelIcon(level) {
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
}

function ParanormalMap() {
  const { user } = useAuthStore();
  const [locations, setLocations] = useState([]);
  const [eventTypes, setEventTypes] = useState(STATIC_EVENT_TYPES);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [newLocation, setNewLocation] = useState({
    title: '',
    description: '',
    latitude: '',
    longitude: '',
    address: '',
    event_type: ''
  });

  useEffect(() => {
    loadLocations();
    loadEventTypes();
    loadUserLocation();
  }, []);

  const loadLocations = async () => {
    try {
      const res = await locationAPI.getLocations();
      setLocations(res.data);
    } catch (err) {
      console.error('加载位置失败:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadEventTypes = async () => {
    try {
      const res = await locationAPI.getEventTypes();
      if (res.data && res.data.length > 0) {
        setEventTypes(res.data);
      }
    } catch (err) {
      console.error('加载类型失败:', err);
    }
  };

  const loadUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setNewLocation(prev => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }));
        },
        (err) => {
          console.error('获取位置失败:', err);
          setNewLocation(prev => ({
            ...prev,
            latitude: 39.9042,
            longitude: 116.4074
          }));
        }
      );
    }
  };

  const handleSubmitLocation = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('请先登录');
      return;
    }

    try {
      await locationAPI.createLocation(newLocation);
      setShowAddModal(false);
      setNewLocation({
        title: '',
        description: '',
        latitude: '',
        longitude: '',
        address: '',
        event_type: ''
      });
      loadLocations();
      alert('灵异地点标记成功！');
    } catch (err) {
      alert('提交失败，请重试');
    }
  };

  const handleLike = async (id) => {
    try {
      await locationAPI.likeLocation(id);
      loadLocations();
    } catch (err) {
      console.error('点赞失败:', err);
    }
  };

  const getEventIcon = (type) => {
    const found = eventTypes.find(e => e.value === type);
    return found?.icon || '❓';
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
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-100 mb-2">🗺️ 灵异地图</h1>
          <p className="text-gray-400">发现并标记身边发生过的灵异事件地点</p>
        </div>
        {user && (
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center gap-2"
          >
            <span>📍</span>
            标记新地点
          </button>
        )}
      </div>

      <div className="bg-gray-800 rounded-xl p-6 mb-8 h-96 flex items-center justify-center border border-gray-700">
        <div className="text-center">
          <div className="text-6xl mb-4">🗺️</div>
          <p className="text-gray-400 mb-2">地图加载中...</p>
          <p className="text-gray-500 text-sm">（此处可集成真实地图服务）</p>
        </div>
      </div>

      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-100 mb-4">📍 已标记的灵异地点 ({locations.length})</h2>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {locations.map((loc) => (
            <div
              key={loc.id}
              className="bg-gray-800 rounded-xl p-5 border border-gray-700 hover:border-gray-600 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{getEventIcon(loc.event_type)}</span>
                  <h3 className="font-bold text-gray-100">{loc.title}</h3>
                </div>
              </div>
              <p className="text-gray-400 text-sm mb-4 line-clamp-3">{loc.description}</p>
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 text-gray-500">
                  <span>{getLevelIcon(loc.user_level)}</span>
                  <span>{loc.username}</span>
                </div>
                <button
                  onClick={() => handleLike(loc.id)}
                  className="flex items-center gap-1 text-gray-400 hover:text-red-400 transition-colors"
                >
                  ❤️ {loc.likes}
                </button>
              </div>
              {loc.address && (
                <div className="mt-3 pt-3 border-t border-gray-700">
                  <p className="text-gray-500 text-sm">📍 {loc.address}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-100 mb-6">标记灵异地点</h3>
            
            <form onSubmit={handleSubmitLocation}>
              <div className="mb-4">
                <label className="block text-gray-300 mb-2">事件类型</label>
                <select
                  value={newLocation.event_type}
                  onChange={(e) => setNewLocation({ ...newLocation, event_type: e.target.value })}
                  className="w-full bg-gray-700 text-gray-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                  required
                >
                  <option value="">选择类型</option>
                  {eventTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.icon} {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-gray-300 mb-2">标题</label>
                <input
                  type="text"
                  value={newLocation.title}
                  onChange={(e) => setNewLocation({ ...newLocation, title: e.target.value })}
                  placeholder="给这个地点起个名字"
                  className="w-full bg-gray-700 text-gray-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-300 mb-2">描述</label>
                <textarea
                  value={newLocation.description}
                  onChange={(e) => setNewLocation({ ...newLocation, description: e.target.value })}
                  placeholder="描述一下发生了什么..."
                  rows={4}
                  className="w-full bg-gray-700 text-gray-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-gray-300 mb-2">地址</label>
                <input
                  type="text"
                  value={newLocation.address}
                  onChange={(e) => setNewLocation({ ...newLocation, address: e.target.value })}
                  placeholder="大致位置（选填）"
                  className="w-full bg-gray-700 text-gray-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-gray-300 mb-2">纬度</label>
                  <input
                    type="number"
                    step="any"
                    value={newLocation.latitude}
                    onChange={(e) => setNewLocation({ ...newLocation, latitude: e.target.value })}
                    className="w-full bg-gray-700 text-gray-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-2">经度</label>
                  <input
                    type="number"
                    step="any"
                    value={newLocation.longitude}
                    onChange={(e) => setNewLocation({ ...newLocation, longitude: e.target.value })}
                    className="w-full bg-gray-700 text-gray-100 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg transition-colors"
                >
                  提交标记
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-gray-600 hover:bg-gray-500 text-white py-3 rounded-lg transition-colors"
                >
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ParanormalMap;
