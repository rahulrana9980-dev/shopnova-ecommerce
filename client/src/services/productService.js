import api from './api';

export const productService = {
  getProducts: (params = {}) =>
    api.get('/products', { params }).then((r) => r.data),
  getProduct: (identifier) =>
    api.get(`/products/${identifier}`).then((r) => r.data),
  getCategories: (params = {}) =>
    api.get('/categories', { params }).then((r) => r.data),
  getReviews: (productId) =>
    api.get(`/reviews/product/${productId}`).then((r) => r.data),
  saveReview: (productId, payload) =>
    api.post(`/reviews/product/${productId}`, payload).then((r) => r.data),
  deleteReview: (reviewId) =>
    api.delete(`/reviews/${reviewId}`).then((r) => r.data),
};
