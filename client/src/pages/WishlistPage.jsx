import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductImage from '../components/ProductImage';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function WishlistPage() {
  useDocumentTitle('Wishlist');
  const { isAuthenticated } = useAuth();
  const { wishlist, loading, toggleWishlist, addToCart } = useCart();
  const toast = useToast();

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <EmptyState
          icon={Heart}
          title="Log in to access your wishlist"
          description="Save your favorite items and come back to them anytime."
          action={
            <Link
              to="/login"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Log in
            </Link>
          }
        />
      </div>
    );
  }

  if (loading) return <LoadingSpinner fullScreen label="Loading wishlist..." />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Saved Wishlist</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {wishlist.length} saved product(s)
        </p>
      </div>

      {wishlist.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any product to save it here for later."
          action={
            <Link
              to="/products"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Explore Products
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.map((product) => (
            <div
              key={product._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <Link
                to={`/products/${product._id}`}
                className="aspect-square bg-slate-100 overflow-hidden"
              >
                <ProductImage
                  src={product.images?.[0]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <Link
                  to={`/products/${product._id}`}
                  className="font-semibold text-sm text-slate-900 hover:text-indigo-600 line-clamp-2"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-base font-bold text-slate-900">
                  ${Number(product.price).toFixed(2)}
                </p>

                <div className="mt-auto pt-4 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={async () => {
                      try {
                        await addToCart({
                          productId: product._id,
                          quantity: 1,
                          variant: {
                            size: product.variants?.sizes?.[0] || '',
                            color: product.variants?.colors?.[0] || '',
                          },
                        });
                      } catch (err) {
                        toast.error(err.message);
                      }
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {product.stock <= 0 ? 'Out of Stock' : 'Move to Cart'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product._id)}
                    className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
