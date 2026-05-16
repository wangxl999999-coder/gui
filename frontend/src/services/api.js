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

export const forumAPI = {
  getSections: () => api.get('/forum/sections'),
  getPosts: (sectionId, params) => api.get(`/forum/sections/${sectionId}/posts`, { params }),
  createPost: (sectionId, data) => api.post(`/forum/sections/${sectionId}/posts`, data),
  getPost: (postId) => api.get(`/forum/posts/${postId}`),
  getReplies: (postId, params) => api.get(`/forum/posts/${postId}/replies`, { params }),
  createReply: (postId, data) => api.post(`/forum/posts/${postId}/replies`, data),
  likePost: (postId) => api.post(`/forum/posts/${postId}/like`),
};

export const pointsAPI = {
  getLevels: () => api.get('/points/levels'),
  getMyPoints: () => api.get('/points/me'),
  getTransactions: (params) => api.get('/points/transactions', { params }),
  getRanking: () => api.get('/points/ranking'),
};

export const locationAPI = {
  getLocations: (params) => api.get('/locations', { params }),
  getLocation: (id) => api.get(`/locations/${id}`),
  createLocation: (data) => api.post('/locations', data),
  likeLocation: (id) => api.post(`/locations/${id}/like`),
  getEventTypes: () => api.get('/locations/types/list'),
};

export const gameAPI = {
  getQuestions: () => api.get('/game/questions'),
  getLevels: () => api.get('/game/levels'),
  submitTest: (data) => api.post('/game/submit', data),
  getRecords: () => api.get('/game/records'),
  getRanking: () => api.get('/game/ranking'),
};

export const settingsAPI = {
  getSounds: () => api.get('/settings/sounds'),
  getDarkMode: () => api.get('/settings/dark-mode'),
  setDarkMode: (enabled) => api.post('/settings/dark-mode', { enabled }),
  getSoundSettings: () => api.get('/settings/sound-settings'),
  setSoundSettings: (data) => api.post('/settings/sound-settings', data),
  getRecommendations: (params) => api.get('/settings/recommendations', { params }),
};

export default api;
