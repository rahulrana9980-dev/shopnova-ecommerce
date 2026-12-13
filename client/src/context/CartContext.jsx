import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const EMPTY_CART = { items: [], itemCount: 0, subtotal: 0 };

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [cart, setCart] = useState(EMPTY_CART);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshCartAndWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      setWishlist([]);
      return;
    }
    setLoading(true);
    try {
      const [cartData, wishData] = await Promise.all([
        cartService.getCart(),
        cartService.getWishlist(),
      ]);
      setCart(cartData.cart || EMPTY_CART);
      setWishlist(wishData.products || []);
    } catch {
      // Keep UI clean if background sync fails
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCartAndWishlist();
  }, [refreshCartAndWishlist]);

  const addToCart = useCallback(
    async ({ productId, quantity = 1, variant = {} }) => {
      if (!isAuthenticated) {
        toast.info('Please log in to add items to your persistent cart.');
        return false;
      }
      const data = await cartService.addToCart({ productId, quantity, variant });
      setCart(data.cart);
      toast.success('Added to your cart!');
      return true;
    },
    [isAuthenticated, toast]
  );

  const updateQuantity = useCallback(
    async (itemId, quantity) => {
      const data = await cartService.updateCartItem(itemId, quantity);
      setCart(data.cart);
      return data.cart;
    },
    []
  );

  const removeItem = useCallback(
    async (itemId) => {
      const data = await cartService.removeCartItem(itemId);
      setCart(data.cart);
      toast.info('Removed item from cart.');
      return data.cart;
    },
    [toast]
  );

  const clearCart = useCallback(async () => {
    const data = await cartService.clearCart();
    setCart(data.cart || EMPTY_CART);
  }, []);

  const toggleWishlist = useCallback(
    async (productId) => {
      if (!isAuthenticated) {
        toast.info('Please log in to save items to your wishlist.');
        return false;
      }
      const data = await cartService.toggleWishlist(productId);
      setWishlist(data.products || []);
      toast.success(data.added ? 'Saved to wishlist.' : 'Removed from wishlist.');
      return data.added;
    },
    [isAuthenticated, toast]
  );

  const isInWishlist = useCallback(
    (productId) => wishlist.some((p) => (p._id || p) === productId),
    [wishlist]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        loading,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        toggleWishlist,
        isInWishlist,
        refreshCartAndWishlist,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
