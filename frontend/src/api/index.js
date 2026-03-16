import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  getUserById: (id) => api.get(`/auth/users/${id}`),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, newPassword) => api.post('/auth/reset-password', { token, newPassword }),
};

// Admin API
export const adminApi = {
  getAllUsers: () => api.get('/admin/users'),
  getUsersByRole: (role) => api.get(`/admin/users/role/${role}`),
  blockUser: (id) => api.put(`/admin/users/${id}/block`),
  unblockUser: (id) => api.put(`/admin/users/${id}/unblock`),
  removeOwner: (id) => api.delete(`/admin/owners/${id}`),
  getStats: () => api.get('/admin/stats'),
};

// Turf API
export const turfApi = {
  create: (data) => api.post('/turfs', data),
  getAll: () => api.get('/turfs'),
  getById: (id) => api.get(`/turfs/${id}`),
  getByOwner: () => api.get('/turfs/owner'),
  getBySport: (sport) => api.get(`/turfs/sport/${sport}`),
  update: (id, data) => api.put(`/turfs/${id}`, data),
  delete: (id) => api.delete(`/turfs/${id}`),
  createSlot: (turfId, data) => api.post(`/turfs/${turfId}/slots`, data),
  createBulkSlots: (turfId, data) => api.post(`/turfs/${turfId}/slots/bulk`, data),
  getSlots: (turfId, date) => api.get(`/turfs/${turfId}/slots`, { params: { date } }),
  getAvailableSlots: (turfId, date) => api.get(`/turfs/${turfId}/slots/available`, { params: { date } }),
};

// Booking API
export const bookingApi = {
  create: (data) => api.post('/bookings', data),
  cancel: (id) => api.put(`/bookings/${id}/cancel`),
  accept: (id) => api.put(`/bookings/${id}/accept`),
  reject: (id) => api.put(`/bookings/${id}/reject`),
  getUserHistory: () => api.get('/bookings/history'),
  getOwnerBookings: () => api.get('/bookings/owner'),
  getTurfBookings: (turfId) => api.get(`/bookings/turf/${turfId}`),
  getAllBookings: () => api.get('/bookings/admin/all'),
};

// Payment API
export const walletApi = {
  create: (userId) => api.post('/wallet/create', { userId }),
  get: (userId) => api.get(`/wallet/${userId}`),
  topup: (userId, amount) => api.post('/wallet/topup', { userId, amount }),
  getTransactions: (userId) => api.get(`/wallet/${userId}/transactions`),
};

// Search API
export const searchApi = {
  nearby: (radius = 5) => api.get('/search/nearby', { params: { radius } }),
  bySport: (sport) => api.get(`/search/sport/${sport}`),
  popular: () => api.get('/search/popular'),
};

export default api;
