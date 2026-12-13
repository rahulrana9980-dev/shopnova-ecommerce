import api from './api';

export const adminService = {
  getStats: () => api.get('/admin/stats').then((r) => r.data),
  getAllOrders: (params = {}) =>
    api.get('/admin/orders', { params }).then((r) => r.data),
  updateOrderStatus: (id, payload) =>
    api.patch(`/admin/orders/${id}/status`, payload).then((r) => r.data),

  createProduct: (payload) => api.post('/products', payload).then((r) => r.data),
  updateProduct: (id, payload) =>
    api.put(`/products/${id}`, payload).then((r) => r.data),
  deleteProduct: (id) => api.delete(`/products/${id}`).then((r) => r.data),

  createCategory: (payload) =>
    api.post('/categories', payload).then((r) => r.data),
  updateCategory: (id, payload) =>
    api.put(`/categories/${id}`, payload).then((r) => r.data),
  deleteCategory: (id) => api.delete(`/categories/${id}`).then((r) => r.data),
};
