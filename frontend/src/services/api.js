import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (data) => api.post('/auth/register', data),
};

export const storyAPI = {
  getStories: (params) => api.get('/stories', { params }),
  getStory: (id) => api.get(`/stories/${id}`),
  getHotStories: () => api.get('/stories/hot'),
  likeStory: (id) => api.post(`/stories/${id}/like`),
  rateStory: (id, rating) => api.post(`/stories/${id}/rate`, { rating }),
  submitStory: (data) => api.post('/stories/submit', data),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  getBookmarks: () => api.get('/users/bookmarks'),
  addBookmark: (data) => api.post('/users/bookmarks', data),
  getBookmark: (storyId) => api.get(`/users/bookmarks/${storyId}`),
  getFavorites: () => api.get('/users/favorites'),
  toggleFavorite: (storyId) => api.post('/users/favorites', { storyId }),
  getSubmissions: () => api.get('/users/submissions'),
};

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  getSubmissions: (status) => api.get('/admin/submissions', { params: { status } }),
  reviewSubmission: (id, data) => api.put(`/admin/submissions/${id}/review`, data),
  getStories: (params) => api.get('/admin/stories', { params }),
  createStory: (data) => api.post('/admin/stories', data),
  updateStory: (id, data) => api.put(`/admin/stories/${id}`, data),
  deleteStory: (id) => api.delete(`/admin/stories/${id}`),
};

export const commentAPI = {
  getComments: (storyId) => api.get(`/comments/story/${storyId}`),
  createComment: (data) => api.post('/comments', data),
  likeComment: (id) => api.post(`/comments/${id}/like`),
  deleteComment: (id) => api.delete(`/comments/${id}`),
};

export const ancientAPI = {
  getStories: (params) => api.get('/ancient', { params }),
  getStory: (id) => api.get(`/ancient/${id}`),
};

export default api;
