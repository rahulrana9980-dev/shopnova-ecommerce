import api from './api';

export const authService = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  logout: () => api.post('/auth/logout').then((r) => r.data),
  getMe: () => api.get('/auth/me').then((r) => r.data),
  updateProfile: (payload) => api.put('/auth/profile', payload).then((r) => r.data),
  changePassword: (payload) =>
    api.put('/auth/change-password', payload).then((r) => r.data),
  forgotPassword: (payload) =>
    api.post('/auth/forgot-password', payload).then((r) => r.data),
  resetPassword: (payload) =>
    api.post('/auth/reset-password', payload).then((r) => r.data),

  getAddresses: () => api.get('/addresses').then((r) => r.data),
  createAddress: (payload) => api.post('/addresses', payload).then((r) => r.data),
  updateAddress: (id, payload) =>
    api.put(`/addresses/${id}`, payload).then((r) => r.data),
  deleteAddress: (id) => api.delete(`/addresses/${id}`).then((r) => r.data),
};
