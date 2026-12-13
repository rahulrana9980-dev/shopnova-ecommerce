import api from './api';

export const cartService = {
  getCart: () => api.get('/cart').then((r) => r.data),
  addToCart: (payload) => api.post('/cart', payload).then((r) => r.data),
  updateCartItem: (itemId, quantity) =>
    api.put(`/cart/${itemId}`, { quantity }).then((r) => r.data),
  removeCartItem: (itemId) => api.delete(`/cart/${itemId}`).then((r) => r.data),
  clearCart: () => api.delete('/cart').then((r) => r.data),

  getWishlist: () => api.get('/wishlist').then((r) => r.data),
  toggleWishlist: (productId) =>
    api.post('/wishlist/toggle', { productId }).then((r) => r.data),
  removeFromWishlist: (productId) =>
    api.delete(`/wishlist/${productId}`).then((r) => r.data),
};
