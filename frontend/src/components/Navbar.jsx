import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';

const Navbar = ({ darkMode, onToggleDarkMode }) => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-dark-800 border-b border-dark-600 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2">
            <span className="text-2xl">👻</span>
            <span className="text-xl font-bold text-accent-red ghost-text">鬼故事平台</span>
          </Link>

          <div className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-300 hover:text-white transition-colors">首页</Link>
            <Link to="/forum" className="text-gray-300 hover:text-white transition-colors">幽冥论坛</Link>
            <Link to="/map" className="text-gray-300 hover:text-white transition-colors">灵异地图</Link>
            <Link to="/courage-test" className="text-gray-300 hover:text-white transition-colors">胆量测试</Link>
            <Link to="/ancient" className="text-gray-300 hover:text-white transition-colors">古籍传说</Link>
            {isAuthenticated && (
              <Link to="/submit" className="text-gray-300 hover:text-white transition-colors">我要投稿</Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className="text-accent-orange hover:text-orange-400 transition-colors">管理后台</Link>
            )}
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={onToggleDarkMode}
              className="text-gray-400 hover:text-yellow-400 transition-colors text-xl"
              title={darkMode ? '切换日间模式' : '切换夜间模式'}
            >
              {darkMode ? '🌙' : '☀️'}
            </button>
            {isAuthenticated ? (
              <div className="flex items-center space-x-4">
                <Link to="/user" className="text-gray-300 hover:text-white transition-colors">
                  {user?.username}
                </Link>
                <button onClick={handleLogout} className="btn-secondary text-sm">
                  退出
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="btn-secondary text-sm">登录</Link>
                <Link to="/register" className="btn-primary text-sm">注册</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
