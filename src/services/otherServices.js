import api from './api';

export const wishlistService = {
  getWishlist: () => api.get('/api/wishlists').then(r => r.data),
  addToWishlist: (toolId) => api.post('/api/wishlists', { toolId }).then(r => r.data),
  removeFromWishlist: (toolId) => api.delete(`/api/wishlists/${toolId}`).then(r => r.data),
};

export const notificationService = {
  getNotifications: () => api.get('/api/notifications').then(r => r.data),
  markRead: (id) => api.patch(`/api/notifications/${id}/read`).then(r => r.data),
  markAllRead: () => api.patch('/api/notifications/read-all').then(r => r.data),
};

export const userService = {
  getProfile: (id) => api.get(`/api/users/${id}`).then(r => r.data),
  updateProfile: (id, data) => api.patch(`/api/users/${id}`, data).then(r => r.data),
  toggleOwnerMode: (id, enabled) =>
    api.patch(`/api/users/${id}/owner-mode`, { isOwnerModeEnabled: enabled }).then(r => r.data),
  deleteAccount: (id) => api.delete(`/api/users/${id}`).then(r => r.data),
};

export const reportService = {
  createReport: (data) => api.post('/api/reports', data).then(r => r.data),
  getMyReports: () => api.get('/api/reports').then(r => r.data),
};

export const paymentService = {
  getOwnerEarnings: (params) => api.get('/api/payments/owner/earnings', { params }).then(r => r.data),
  getPaymentHistory: () => api.get('/api/payments/history').then(r => r.data),
};

export const uploadService = {
  // NOTE: Do NOT set Content-Type here. The axios interceptor in api.js detects FormData
  // and removes the Content-Type header so the browser can set the correct multipart boundary.
  uploadImage: (formData) =>
    api.post('/api/upload/image', formData).then(r => r.data),
  deleteImage: (publicId) => api.delete('/api/upload/image', { data: { publicId } }).then(r => r.data),
};


export const adminService = {
  getStats: () => api.get('/api/admin/stats').then(r => r.data),
  getUsers: (params) => api.get('/api/admin/users', { params }).then(r => r.data),
  updateUserStatus: (id, status) => api.patch(`/api/admin/users/${id}/status`, { status }).then(r => r.data),
  getListings: (params) => api.get('/api/admin/listings', { params }).then(r => r.data),
  updateListing: (id, data) => api.patch(`/api/admin/listings/${id}`, data).then(r => r.data),
  getReports: (params) => api.get('/api/admin/reports', { params }).then(r => r.data),
  resolveReport: (id, data) => api.patch(`/api/admin/reports/${id}`, data).then(r => r.data),
  getAnalytics: (params) => api.get('/api/admin/analytics', { params }).then(r => r.data),
};
