import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductImage from './ProductImage';
import StarRating from './StarRating';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const wishlisted = isInWishlist(product._id);
  const outOfStock = product.stock <= 0;
  const discountPercent =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
        )
      : 0;

  async function handleQuickAdd(e) {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    setAdding(true);
    try {
      const defaultVariant = {
        size: product.variants?.sizes?.[0] || '',
        color: product.variants?.colors?.[0] || '',
      };
      const ok = await addToCart({
        productId: product._id,
        quantity: 1,
        variant: defaultVariant,
      });
      if (!ok) {
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAdding(false);
    }
  }

  async function handleWishlist(e) {
    e.preventDefault();
    e.stopPropagation();
    try {
      const result = await toggleWishlist(product._id);
      if (result === false && !wishlisted) {
        // Redirect unauthenticated users who click wishlist
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md">
      <Link
        to={`/products/${product._id}`}
        className="relative aspect-square overflow-hidden bg-slate-100"
      >
        <ProductImage
          src={product.images?.[0]}
          alt={product.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {discountPercent > 0 && (
            <span className="rounded-full bg-rose-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-xs">
              -{discountPercent}%
            </span>
          )}
          {outOfStock ? (
            <span className="rounded-full bg-slate-900/85 px-2.5 py-0.5 text-xs font-semibold text-white">
              Out of Stock
            </span>
          ) : product.stock <= 5 ? (
            <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-semibold text-white">
              Only {product.stock} left
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          className={`absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border shadow-xs transition ${
            wishlisted
              ? 'border-rose-200 bg-rose-50 text-rose-600'
              : 'border-slate-200 bg-white/90 text-slate-600 hover:text-rose-600'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-500' : ''}`} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-indigo-600">
            {product.categoryId?.name || 'General'}
          </span>
          <StarRating rating={product.ratingAverage} count={product.reviewCount} />
        </div>

        <Link
          to={`/products/${product._id}`}
          className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-indigo-600 transition"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <div>
            <span className="text-lg font-bold text-slate-900">
              ${Number(product.price).toFixed(2)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="ml-2 text-xs text-slate-400 line-through">
                ${Number(product.compareAtPrice).toFixed(2)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock || adding}
            onClick={handleQuickAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {adding ? 'Adding...' : outOfStock ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>
    </div>
  );
}
