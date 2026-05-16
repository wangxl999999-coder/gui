import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import StoryDetail from './pages/StoryDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import SubmitStory from './pages/SubmitStory';
import UserCenter from './pages/UserCenter';
import AncientStories from './pages/AncientStories';
import AncientDetail from './pages/AncientDetail';
import Forum from './pages/Forum';
import ForumSection from './pages/ForumSection';
import ForumPost from './pages/ForumPost';
import CourageTest from './pages/CourageTest';
import ParanormalMap from './pages/ParanormalMap';
import AdminDashboard from './pages/admin/Dashboard';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import BackgroundSound from './components/BackgroundSound';
import { settingsAPI } from './services/api';
import useAuthStore from './store/useAuthStore';

function App() {
  const { isAuthenticated } = useAuthStore();
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      loadDarkModeSetting();
    }
  }, [isAuthenticated]);

  const loadDarkModeSetting = async () => {
    try {
      const res = await settingsAPI.getDarkMode();
      setDarkMode(res.data.enabled);
    } catch (err) {
      console.error('加载夜间模式设置失败:', err);
    }
  };

  const toggleDarkMode = async () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    if (isAuthenticated) {
      try {
        await settingsAPI.setDarkMode(newMode);
      } catch (err) {
        console.error('保存设置失败:', err);
      }
    }
  };

  return (
    <Router>
      <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'bg-gray-900' : 'bg-gray-800'}`}>
        <Navbar darkMode={darkMode} onToggleDarkMode={toggleDarkMode} />
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/story/:id" element={<StoryDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/submit" element={<PrivateRoute><SubmitStory /></PrivateRoute>} />
            <Route path="/user" element={<PrivateRoute><UserCenter /></PrivateRoute>} />
            <Route path="/ancient" element={<AncientStories />} />
            <Route path="/ancient/:id" element={<AncientDetail />} />
            <Route path="/forum" element={<Forum />} />
            <Route path="/forum/section/:sectionId" element={<ForumSection />} />
            <Route path="/forum/post/:postId" element={<ForumPost />} />
            <Route path="/courage-test" element={<CourageTest />} />
            <Route path="/map" element={<ParanormalMap />} />
            <Route path="/admin/*" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          </Routes>
        </main>
        <BackgroundSound />
      </div>
    </Router>
  );
}

export default App;
