import { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import UserManagement from './UserManagement';
import SubmissionReview from './SubmissionReview';
import StoryManagement from './StoryManagement';

const AdminDashboard = () => {
  const location = useLocation();
  const [activeMenu, setActiveMenu] = useState('users');

  const menuItems = [
    { id: 'users', label: '用户管理', path: '/admin/users' },
    { id: 'submissions', label: '投稿审核', path: '/admin/submissions' },
    { id: 'stories', label: '故事管理', path: '/admin/stories' },
  ];

  return (
    <div className="flex gap-6">
      <div className="w-64 flex-shrink-0">
        <div className="bg-dark-800 rounded-xl p-4 border border-dark-600 sticky top-24">
          <h2 className="text-xl font-bold text-white mb-4">⚙️ 管理后台</h2>
          <nav className="space-y-2">
            {menuItems.map((item) => (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => setActiveMenu(item.id)}
                className={`block px-4 py-3 rounded-lg transition-colors ${
                  location.pathname === item.path
                    ? 'bg-accent-red text-white'
                    : 'text-gray-300 hover:bg-dark-700'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<UserManagement />} />
          <Route path="/users" element={<UserManagement />} />
          <Route path="/submissions" element={<SubmissionReview />} />
          <Route path="/stories" element={<StoryManagement />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;
