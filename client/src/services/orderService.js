import api from './api';

export const orderService = {
  createOrder: (payload) => api.post('/orders', payload).then((r) => r.data),
  getMyOrders: (params = {}) =>
    api.get('/orders/my', { params }).then((r) => r.data),
  getOrderById: (id) => api.get(`/orders/${id}`).then((r) => r.data),
  cancelOrder: (id, reason = '') =>
    api.patch(`/orders/${id}/cancel`, { reason }).then((r) => r.data),
};
