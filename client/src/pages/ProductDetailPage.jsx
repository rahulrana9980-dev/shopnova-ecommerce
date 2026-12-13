import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Trash2,
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import ProductImage from '../components/ProductImage';
import StarRating from '../components/StarRating';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { productService } from '../services/productService';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useDocumentTitle(product?.name || 'Product Details');

  async function loadDetails() {
    setLoading(true);
    setError('');
    try {
      const res = await productService.getProduct(id);
      setProduct(res.product);
      setReviews(res.reviews || []);
      setActiveImage(0);
      setSelectedSize(res.product?.variants?.sizes?.[0] || '');
      setSelectedColor(res.product?.variants?.colors?.[0] || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetails();
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen label="Loading product details..." />;

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">Product Unavailable</h2>
        <p className="mt-2 text-sm text-slate-500">{error || 'Product not found.'}</p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;
  const wishlisted = isInWishlist(product._id);

  async function handleAddToCart() {
    if (!isAuthenticated) {
      toast.info('Please log in to add items to your cart.');
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await addToCart({
        productId: product._id,
        quantity,
        variant: { size: selectedSize, color: selectedColor },
      });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAdding(false);
    }
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!comment.trim() || comment.trim().length < 5) {
      toast.error('Please write at least 5 characters for your review.');
      return;
    }
    setSubmittingReview(true);
    try {
      await productService.saveReview(product._id, { rating, comment: comment.trim() });
      toast.success('Review submitted!');
      setComment('');
      await loadDetails();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleDeleteReview(reviewId) {
    try {
      await productService.deleteReview(reviewId);
      toast.info('Review deleted.');
      await loadDetails();
    } catch (err) {
      toast.error(err.message);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
        <Link to="/products" className="hover:text-indigo-600 inline-flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" />
          Catalogue
        </Link>
        <span>/</span>
        {product.categoryId && (
          <>
            <Link
              to={`/products?category=${product.categoryId.slug}`}
              className="hover:text-indigo-600"
            >
              {product.categoryId.name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="truncate font-medium text-slate-900">{product.name}</span>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <ProductImage
              src={product.images?.[activeImage]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    activeImage === idx
                      ? 'border-indigo-600 ring-2 ring-indigo-100'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <ProductImage
                    src={img}
                    alt={`${product.name} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            {product.categoryId?.name || 'General'}
          </span>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">{product.name}</h1>

          <div className="mt-3 flex items-center gap-4">
            <StarRating rating={product.ratingAverage} count={product.reviewCount} size="md" />
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                outOfStock
                  ? 'bg-rose-50 text-rose-700'
                  : product.stock <= 5
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {outOfStock
                ? 'Out of Stock'
                : `${product.stock} unit(s) available`}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">
              ${Number(product.price).toFixed(2)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-lg text-slate-400 line-through">
                ${Number(product.compareAtPrice).toFixed(2)}
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          {/* Variants */}
          {product.variants?.sizes?.length > 0 && (
            <div className="mt-6">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Size
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      selectedSize === size
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.variants?.colors?.length > 0 && (
            <div className="mt-5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Color
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      selectedColor === color
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {selectedColor === color && <Check className="h-3.5 w-3.5" />}
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={outOfStock || quantity <= 1}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={outOfStock || quantity >= product.stock}
                className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock || adding}
              onClick={handleAddToCart}
              className="flex-1 min-w-44 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              <ShoppingBag className="h-4 w-4" />
              {outOfStock ? 'Out of Stock' : adding ? 'Adding to Cart...' : 'Add to Cart'}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product._id)}
              className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                wishlisted
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart className={`h-4 w-4 ${wishlisted ? 'fill-rose-500' : ''}`} />
              {wishlisted ? 'Saved' : 'Wishlist'}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 border-t border-slate-200 pt-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Customer Reviews ({reviews.length})
            </h2>

            {reviews.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No reviews yet. Be the first to review this product!
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {reviews.map((rev) => {
                  const canDelete =
                    isAdmin || (user && rev.userId?._id === user.id);
                  return (
                    <div
                      key={rev._id}
                      className="rounded-2xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {rev.userId?.name || 'Verified Customer'}
                          </p>
                          <div className="mt-1 flex items-center gap-2">
                            <StarRating rating={rev.rating} />
                            <span className="text-xs text-slate-400">
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev._id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete review"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <p className="mt-3 text-sm text-slate-600">{rev.comment}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 h-fit">
            <h3 className="text-base font-bold text-slate-900">Write a Review</h3>
            {!isAuthenticated ? (
              <p className="mt-3 text-sm text-slate-500">
                Please{' '}
                <Link to="/login" className="font-semibold text-indigo-600 hover:underline">
                  log in
                </Link>{' '}
                to submit a rating and review.
              </p>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Rating
                  </label>
                  <div className="mt-2 flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`h-6 w-6 ${
                            star <= rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Your Comment
                  </label>
                  <textarea
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience with quality, fit, or performance..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-hidden"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-indigo-600 disabled:opacity-50"
                >
                  {submittingReview ? 'Saving...' : 'Submit Review'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
