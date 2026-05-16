import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import StoryDetail from './pages/StoryDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import SubmitStory from './pages/SubmitStory';
import UserCenter from './pages/UserCenter';
import AncientStories from './pages/AncientStories';
import AncientDetail from './pages/AncientDetail';
import AdminDashboard from './pages/admin/Dashboard';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-dark-900">
        <Navbar />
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
            <Route path="/admin/*" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
